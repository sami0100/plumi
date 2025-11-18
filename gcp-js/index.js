const gcp = require("@pulumi/gcp");

const bucket = new gcp.storage.Bucket("bucket", {
  name: "my-first-bucket-123",
  location: "US",
});

exports.bucketName = bucket.name;