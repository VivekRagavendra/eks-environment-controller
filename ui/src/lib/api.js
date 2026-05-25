// Get API URL - priority: env var > config.json > default
let API_BASE_URL = import.meta.env.VITE_API_BASE_URL

// Load from config.json if not in env (for S3 deployments)
if (!API_BASE_URL && typeof window !== 'undefined') {
  fetch('/config.json')
    .then(res => res.ok ? res.json() : null)
    .then(config => {
      if (config?.apiUrl) {
        API_BASE_URL = config.apiUrl
      }
    })
    .catch(() => {
      // Ignore errors - will use default
    })
}

// Default fallback
if (!API_BASE_URL) {
  API_BASE_URL = 'https://abc123def4.execute-api.us-east-1.amazonaws.com'
}

// Get auth token if Cognito is enabled
const getAuthHeaders = async () => {
  const headers = {
    'Content-Type': 'application/json',
    'Cache-Control': 'no-cache',
    'Pragma': 'no-cache'
  }
  
  if (import.meta.env.VITE_COGNITO_ENABLED === 'true') {
    try {
      const { getAuthToken } = await import('../auth/cognito')
      const token = await getAuthToken()
      headers['Authorization'] = `Bearer ${token}`
    } catch (err) {
      console.error('Failed to get auth token:', err)
      throw new Error('Authentication failed')
    }
  }
  
  return headers
}

// Helper to get current API URL (supports async loading from config.json)
const getApiBaseUrl = async () => {
  if (API_BASE_URL) return API_BASE_URL
  
  // Try to load from config.json
  try {
    const configResponse = await fetch('/config.json')
    if (configResponse.ok) {
      const config = await configResponse.json()
      if (config?.apiUrl) {
        return config.apiUrl
      }
    }
  } catch (err) {
    // Ignore errors
  }
  
  return 'https://abc123def4.execute-api.us-east-1.amazonaws.com'
}

const apiRequest = async (endpoint, options = {}) => {
  const baseUrl = await getApiBaseUrl()
  const headers = await getAuthHeaders()
  
  const url = `${baseUrl}${endpoint}`
  console.log('API Request:', url, options.method || 'GET')
  
  // Add timeout for fetch requests (30 seconds)
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 30000)
  
  let response
  try {
    response = await fetch(url, {
      ...options,
      headers: {
        ...headers,
        ...options.headers,
      },
      signal: controller.signal,
    })
    clearTimeout(timeoutId)
  } catch (err) {
    clearTimeout(timeoutId)
    if (err.name === 'AbortError') {
      throw new Error(`Request timeout: The API Gateway endpoint (${url}) is not responding. This usually means:
1. The API Gateway is not deployed - run 'terragrunt apply' in infrastructure/
2. The Lambda functions are not deployed - run the deployment scripts
3. The API Gateway URL is incorrect - check config.json or VITE_API_BASE_URL env var`)
    }
    throw err
  }
  
  if (!response.ok) {
    let errorText = ''
    try {
      errorText = await response.text()
      const errorJson = JSON.parse(errorText)
      errorText = errorJson.message || errorJson.error || errorText
    } catch {
      // If not JSON, use text as-is
    }
    
    // More helpful error messages
    if (response.status === 503) {
      throw new Error(`Service Unavailable (503): The API Gateway or Lambda function may not be deployed. Run 'terragrunt apply' in the infrastructure/ directory to deploy.`)
    } else if (response.status === 404) {
      throw new Error(`Endpoint Not Found (404): ${endpoint} - Verify the API Gateway routes are configured.`)
    } else if (response.status === 500) {
      throw new Error(`Server Error (500): ${errorText || 'The Lambda function encountered an error. Check CloudWatch logs.'}`)
    }
    
    throw new Error(`HTTP ${response.status}: ${errorText || 'Request failed'}`)
  }
  
  return response.json()
}

export const api = {
  // Get all apps
  getApps: () => apiRequest('/apps'),
  
  // Get single app
  getApp: (appName) => apiRequest(`/apps/${encodeURIComponent(appName)}`),
  
  // Start app
  startApp: (appName) => apiRequest('/start', {
    method: 'POST',
    body: JSON.stringify({ app: appName }),
  }),
  
  // Stop app
  stopApp: (appName) => apiRequest('/stop', {
    method: 'POST',
    body: JSON.stringify({ app: appName }),
  }),
  
  // Get cost data
  getCost: (appName) => apiRequest(`/apps/${encodeURIComponent(appName)}/cost`),
  
  // Get schedule
  getSchedule: (appName) => apiRequest(`/apps/${encodeURIComponent(appName)}/schedule`),
  
  // Toggle schedule enable
  toggleSchedule: (appName, enabled) => apiRequest(`/apps/${encodeURIComponent(appName)}/schedule/enable`, {
    method: 'POST',
    body: JSON.stringify({ enabled }),
  }),
  
  // Start database
  startDb: (appName, component) => apiRequest('/db/start', {
    method: 'POST',
    body: JSON.stringify({ app: appName, component }),
  }),
  
  // Stop database
  stopDb: (appName, component) => apiRequest('/db/stop', {
    method: 'POST',
    body: JSON.stringify({ app: appName, component }),
  }),
  
  // Start EC2 instance
  startEc2: (instanceId) => apiRequest('/ec2/start', {
    method: 'POST',
    body: JSON.stringify({ instanceId }),
  }),
  
  // Stop EC2 instance
  stopEc2: (instanceId) => apiRequest('/ec2/stop', {
    method: 'POST',
    body: JSON.stringify({ instanceId }),
  }),
  
  // Quick status check
  quickStatus: (appName) => apiRequest(`/status/quick?app=${encodeURIComponent(appName)}`),
}
