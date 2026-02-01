// Change following parameters/resources namings according to your pipeline structure
export const GITHUB_OWNER = "GithubOwner"; // parameter
export const GITHUB_REPO_NAME = "GithubRepoName"; // parameter
export const GITHUB_BRANCH = "GithubBranch"; // parameter
export const GITHUB_SECRET_TOKEN = "GithubSecretToken"; // parameter
export const S3_OBJECT_KEY = "S3ObjectKey"; // parameter
export const PIPELINE = "Pipeline"; // resource
export const PIPELINE_WEBHOOK = "PipelineWebhook"; // resource
export const PIPELINE_SOURCE_STAGE = "Source"; // source stage resource in pipeline
export const PIPELINE_CODEBUILD_STAGE = "Build-And-Deploy"; // source stage resource in pipeline

// Change these resources to be deleted according to your pipeline structure
export const RESOURCES_TO_DELETE = []; // SourceBucket
export const OUTPUTS_TO_DELETE = [];
