#!/bin/bash
set -e

echo "Building Lambda packages with dependencies..."
echo ""

mkdir -p build

# Function to build a Lambda package
build_lambda() {
    local lambda_name=$1
    local lambda_dir="lambdas/$lambda_name"
    local build_dir="build/$lambda_name-package"
    local zip_file="build/$lambda_name.zip"
    
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "Building: $lambda_name"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    
    # Clean previous build
    rm -rf "$build_dir" "$zip_file"
    mkdir -p "$build_dir"
    
    # Install dependencies
    if [ -f "$lambda_dir/requirements.txt" ]; then
        echo "Installing dependencies..."
        pip3 install -q --no-cache-dir --no-compile -t "$build_dir" -r "$lambda_dir/requirements.txt"
    fi
    
    # Copy Lambda code
    echo "Copying Lambda code..."
    cp "$lambda_dir/lambda_function.py" "$build_dir/"
    
    # Copy config directory if it exists (for config loader)
    if [ -d "$lambda_dir/config" ]; then
        echo "Copying config module..."
        cp -r "$lambda_dir/config" "$build_dir/"
    fi
    
    # Copy config.yaml to Lambda package (for Lambda runtime)
    if [ -f "config/config.yaml" ]; then
        echo "Copying config.yaml..."
        mkdir -p "$build_dir/config"
        cp "config/config.yaml" "$build_dir/config/"
    fi
    
    # Clean up unnecessary files before creating ZIP
    echo "Cleaning up unnecessary files..."
    find "$build_dir" -type d -name "__pycache__" -exec rm -rf {} + 2>/dev/null || true
    find "$build_dir" -type f -name "*.pyc" -delete 2>/dev/null || true
    find "$build_dir" -type d -name "tests" -exec rm -rf {} + 2>/dev/null || true
    find "$build_dir" -type d -name "*.dist-info" -exec rm -rf {} + 2>/dev/null || true
    find "$build_dir" -type d -name "*.egg-info" -exec rm -rf {} + 2>/dev/null || true
    
    # Create ZIP
    echo "Creating ZIP package..."
    cd "$build_dir"
    zip -q -r "../$lambda_name.zip" . -x "*.pyc" "__pycache__/*" "*/tests/*" "*.dist-info/*" "*.egg-info/*"
    cd - > /dev/null
    
    # Cleanup
    rm -rf "$build_dir"
    
    echo "✅ Built: $zip_file"
    echo ""
}

# Build all Lambda functions
build_lambda "discovery"
build_lambda "controller"
build_lambda "health-monitor"
build_lambda "api-handler"
build_lambda "cost-tracker"
build_lambda "scheduler"

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ ALL LAMBDA PACKAGES BUILT!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
ls -lh build/*.zip


