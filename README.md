# aws-cft-automation

This can be used to automate AWS CloudFormation (CFT) stack creation and update operations.

## Automate AWS CFT Stack Creation or Update

This section covers how to fetch existing CloudFormation templates from AWS and update or create stacks automatically.

### Step 1: Fetch Existing CFT Stacks from AWS (If exists)

Use the `get:stack-cfts` script to pull existing CloudFormation templates from your AWS account:

```bash
npm run get:stack-cfts
```

**Prerequisites:**
- Add the stack names you want to fetch in `constants/updatableStackDetails.js`
- The stack must already exist in your AWS account for the script to retrieve its template

**What it does:**
- Fetches the CloudFormation template from AWS for each stack specified in `updatableStackDetails.js`
- Saves the templates as YAML files in the `aws-cfts/` directory with the naming format: `{stack-name}.yaml`

**Example configuration in `constants/updatableStackDetails.js`:**

```javascript
const updatableStackDetails = [
  {
    stacks: ["aws-cft-automation-test-pipeline"],
    parameters: [
      {
        ParameterKey: "AppName",
        ParameterValue: "AWS CFT Automation Test App",
      },
      {
        ParameterKey: "S3ObjectKey",
        ParameterValue: "aws-cft-automation-test-app-ui.zip",
      },
    ],
  },
];
```

Sample parameters given above are used for the deployment of `aws-cft-automation-test-pipeline.yaml` for testing purposes.

### Step 2: Update Stack Parameters

Configure the parameters for your stacks in `constants/updatableStackDetails.js`:

- **stacks**: Array of stack names you want to update or create
- **parameters**: Array of parameter key-value pairs required for the CloudFormation stack

### Step 3: Create or Update Stacks

Run the `update:stacks` script to apply your changes:

```bash
npm run update:stacks
```

**What it does:**

1. **Checks if stack exists:**
   - Uses `cloudformationStackDescribe()` to verify if the stack exists in AWS
   
2. **Creates new stack (if doesn't exist):**
   - Reads the CloudFormation template from the `aws-cfts/` directory
   - For this, you've to create template file in `aws-cfts/` directory
   - Creates a new stack using the template and parameters defined in `updatableStackDetails.js`
   
3. **Updates existing stack (if exists):**
   - Updates the existing stack with any changes made to the template or parameters
   - Run `get:stack-cfts` to fetch existing stack from AWS Cloudformation
   - Applies the updated parameters from `updatableStackDetails.js`

4. **Generates results:**
   - Creates a `cftUpdates.json` file in the `resolved-json/` directory with the status of each stack operation (COMPLETED or FAILED)

**Output Example:**

```json
[
  {
    "stack": "aws-cft-automation-test-pipeline",
    "status": "COMPLETED",
    "error": ""
  }
]
```
