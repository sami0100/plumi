import pulumi
from pulumi_gcp import storage

bucket = storage.Bucket("bucket", name="my-first-bucket-123", location="US")

pulumi.export("bucketName", bucket.name)