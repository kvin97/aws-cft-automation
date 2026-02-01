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

## Customized Bulk Update Process for CFT Stacks

This section covers the advanced bulk update process that allows you to programmatically modify CloudFormation templates across multiple stacks. This is useful when you need to make structural changes to Parameters, Resources, or Outputs across multiple CloudFormation stacks simultaneously.

### Prerequisites

1. **Define Stack Names and Parameters:**
   - Add all stack names you want to update in `constants/updatableStackDetails.js`
   - Include the updatable parameters for each stack
   - This file acts as the configuration source for the bulk update process

2. **Fetch Existing Templates:**
   - Run the `get:stack-cfts` script to fetch the CloudFormation templates from AWS:
   
   ```bash
   npm run get:stack-cfts
   ```
   
   - This saves the templates as YAML files in the `aws-cfts/` directory

### Run Bulk Update Process

Execute the customized stack migration script:

```bash
npm run update:stack-migration
```

### What Happens During the Process

The `update:stack-migration` script performs the following automated workflow for each stack:

1. **Reads Stack Names:**
   - Retrieves all stack names from the `aws-cfts/` directory (fetched via `get:stack-cfts`)
   - Matches them with the configurations in `updatableStackDetails.js`

2. **Loads YAML Content:**
   - Reads the actual YAML file content from the `aws-cfts/` directory for each stack

3. **Converts YAML to JSON:**
   - Transforms the YAML CloudFormation template into JSON format
   - Saves the original JSON to `old-cfts-json/` directory for reference
   - JSON format makes it easier to programmatically modify template structure

4. **Modifies Template Structure:**
   - Uses the JSON content to modify **Parameters**, **Resources**, and **Outputs** sections
   - Applies customizations defined in `constants/stackMigration.js`
   - This allows automated bulk changes across multiple CFT stacks (e.g., adding/removing resources, updating parameter names, etc.)
   - Saves the modified JSON to `new-cfts-json/` directory

5. **Converts Modified JSON Back to YAML:**
   - Transforms the updated JSON back to YAML format
   - Ensures CloudFormation intrinsic functions (like `!Ref`, `!Sub`, `!GetAtt`) are properly formatted
   - Saves the updated YAML to `new-cfts/` directory

6. **Validates Updated YAML:**
   - Validates the modified template against AWS CloudFormation service
   - Ensures the template syntax and structure are valid before deployment
   - Prevents deployment failures due to template errors

7. **Updates Stack in CloudFormation:**
   - Applies the validated YAML template to update the stack in AWS
   - Uses the parameters defined in `updatableStackDetails.js`

8. **Generates Update Logs:**
   - Creates a `stack-migration-cft-update-logs.txt` file with the status of each stack update
   - Logs success or failure messages for each processed stack

### Configuration File: `constants/stackMigration.js`

This file defines the customizations to apply during bulk updates:

- **Parameter mappings:** Define which parameters to add, modify, or remove
- **Resources to delete:** Specify resources that should be removed from templates
- **Outputs to delete:** Specify outputs that should be removed from templates

**Example:**

```javascript
export const RESOURCES_TO_DELETE = ["OldSourceBucket"];
export const OUTPUTS_TO_DELETE = ["OldBucketName"];
```
