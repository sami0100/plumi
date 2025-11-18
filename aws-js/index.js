const aws = require("@pulumi/aws");

const bucket = new aws.s3.Bucket("bucket");

const ami = aws.ec2.getAmi({
  owners: ["099720109477"],
  filters: [{ name: "name", values: ["ubuntu/images/hvm-ssd/ubuntu-focal-20.04-amd64-server-*"] }],
  mostRecent: true,
}, { async: true });

const instance = new aws.ec2.Instance("instance", {
  instanceType: "t2.micro",
  ami: ami.then(a => a.id),
  tags: { Name: "my-ec2-instance" },
});

exports.bucketName = bucket.id;
exports.instanceId = instance.id;