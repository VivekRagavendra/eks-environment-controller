// Type definitions for the EKS App Controller Dashboard

/**
 * @typedef {Object} ComponentStatus
 * @property {string} state - "running" | "stopped" | "ACTIVE" | "UPDATING" | "DEGRADED" | "NOT_FOUND"
 * @property {string} [instance_id] - EC2 instance ID for databases
 * @property {string} [host] - Database host
 * @property {string|number} [port] - Database port
 * @property {boolean} [shared] - Whether resource is shared
 * @property {boolean} [is_shared] - Alternative shared flag
 * @property {string[]} [shared_with] - List of apps sharing this resource
 */

/**
 * @typedef {Object} PodStatus
 * @property {number} total - Total pod count
 * @property {number} running - Running pod count
 * @property {number} pending - Pending pod count
 * @property {number} crashloop - CrashLoop pod count
 * @property {Object[]} [details] - Detailed pod information
 * @property {string} [details[].name] - Pod name
 * @property {string} [details[].phase] - Pod phase (Running, Pending, etc.)
 * @property {number} [details[].restarts] - Restart count
 * @property {string} [details[].owner] - Owner (deployment/statefulset)
 */

/**
 * @typedef {Object} NodeGroup
 * @property {string} name - NodeGroup name
 * @property {string} status - "ACTIVE" | "UPDATING" | "DEGRADED" | "NOT_FOUND"
 * @property {number} desired - Desired node count
 * @property {number} current - Current node count
 * @property {number} min - Minimum node count
 * @property {number} max - Maximum node count
 * @property {boolean} [shared] - Whether NodeGroup is shared
 * @property {boolean} [is_shared] - Alternative shared flag
 * @property {string[]} [shared_with] - List of apps sharing this NodeGroup
 */

/**
 * @typedef {Object} App
 * @property {string} name - Application name (hostname)
 * @property {string} [app] - Alternative name field
 * @property {string} [app_name] - Alternative name field
 * @property {string} [hostname] - Alternative name field
 * @property {string} namespace - Kubernetes namespace
 * @property {string[]} hostnames - List of hostnames
 * @property {Object} status - Status object
 * @property {string} status.status - "UP" | "DOWN"
 * @property {Object} [http] - HTTP status
 * @property {number} [http.code] - HTTP status code
 * @property {number} [http.latency_ms] - Response latency
 * @property {number} [http_code] - Alternative HTTP code field
 * @property {number} [http_latency_ms] - Alternative latency field
 * @property {ComponentStatus} [postgres] - PostgreSQL component status
 * @property {ComponentStatus} [neo4j] - Neo4j component status
 * @property {NodeGroup[]} [nodegroups] - Array of NodeGroups
 * @property {NodeGroup} [nodegroup] - Single NodeGroup (will be converted to array)
 * @property {PodStatus} pods - Pod status
 * @property {string} [last_checked] - Last check timestamp
 */

/**
 * @typedef {Object} CostSummary
 * @property {number} daily_cost - Daily cost in USD
 * @property {number} mtd_cost - Month-to-date cost in USD
 * @property {number} projected_monthly - Projected monthly cost in USD
 * @property {Object} breakdown - Cost breakdown by component
 * @property {number} [breakdown.nodegroups] - NodeGroup costs
 * @property {number} [breakdown.postgres_ec2] - PostgreSQL EC2 costs
 * @property {number} [breakdown.postgres_ebs] - PostgreSQL EBS costs
 * @property {number} [breakdown.neo4j_ec2] - Neo4j EC2 costs
 * @property {number} [breakdown.neo4j_ebs] - Neo4j EBS costs
 * @property {number} [breakdown.network] - Network costs
 */

/**
 * @typedef {Object} Schedule
 * @property {boolean} enabled - Whether scheduling is enabled for this app
 * @property {string} [timezone] - Timezone (e.g., "Asia/Kolkata")
 * @property {string[]} [weekdays] - Days of week (e.g., ["Mon", "Tue", "Wed", "Thu", "Fri"])
 * @property {string} [start_time] - Start time (e.g., "09:00")
 * @property {string} [stop_time] - Stop time (e.g., "22:00")
 * @property {boolean} [weekend_shutdown] - Whether to shutdown on weekends
 */

/**
 * @typedef {Object} ApiResponse
 * @property {App[]} [apps] - Array of apps (for GET /apps)
 * @property {App} [app] - Single app (for GET /apps/{app})
 * @property {number} [count] - Count of apps
 * @property {string} [message] - Response message
 */

/**
 * @typedef {Object} StartStopRequest
 * @property {string} app - Application name
 */

/**
 * @typedef {Object} DbControlRequest
 * @property {string} app - Application name
 * @property {string} component - "postgres" | "neo4j"
 */

/**
 * @typedef {Object} Ec2ControlRequest
 * @property {string} instanceId - EC2 instance ID
 */

/**
 * @typedef {Object} ScheduleEnableRequest
 * @property {boolean} enabled - Enable or disable scheduling
 */

export {}
