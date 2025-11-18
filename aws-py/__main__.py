import pulumi
from pulumi_aws import s3, ec2

bucket = s3.Bucket("bucket")

ami = ec2.get_ami(owners=["099720109477"], filters=[ec2.GetAmiFilterArgs(name="name", values=["ubuntu/images/hvm-ssd/ubuntu-focal-20.04-amd64-server-*"])], most_recent=True)

instance = ec2.Instance("instance", instance_type="t2.micro", ami=ami.id, tags={"Name": "web-server"})

pulumi.export("bucketName", bucket.id)
pulumi.export("instanceId", instance.id)