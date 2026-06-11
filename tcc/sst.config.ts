// eslint-disable-next-line @typescript-eslint/triple-slash-reference
/// <reference path="./.sst/platform/config.d.ts" />
export default $config({
  app(input) {
    return {
      name: 'tcc',
      removal: input?.stage === 'production' ? 'retain' : 'remove',
      protect: ['production'].includes(input?.stage),
      home: 'aws',
      providers: { aws: { region: process.env.AWS_REGION! } },
    };
  },
  async run() {
    // const vpcId = process.env.VPC_ID!;
    // const securityGroupId = process.env.SECURITY_GROUP_ID!;
    // const vpc = await aws.ec2.getVpc({ id: vpcId });
    // const subnets = await aws.ec2.getSubnets({
    //   filters: [{ name: "vpc-id", values: [vpcId] }],
    // });
    // const privateSubnetIds = subnets.ids;

    new sst.aws.Nextjs('GreenerRoutes', {
      server: {
        timeout: '120 seconds',
      },
      // vpc: {
      //   privateSubnets: privateSubnetIds,
      //   securityGroups: [securityGroupId],
      // },
      domain: {
        name: 'greener-routes.hansen-lim.dev',
        cert: 'arn:aws:acm:us-east-1:401836345412:certificate/20577a61-3516-42d5-9375-24d5114b0133',
        dns: sst.aws.dns({
          zone: 'Z05682382OM1YXSLC68G7',
        }),
      },
      environment: {
        NEXT_PUBLIC_COGNITO_CLIENT_ID: process.env.COGNITO_CLIENT_ID!,
        COGNITO_USER_POOL_ID: process.env.COGNITO_USER_POOL_ID!,
        BACKEND_URL: process.env.BACKEND_URL!,
        DATABASE_URL: process.env.DATABASE_URL!,
        NEXT_PUBLIC_API_GATEWAY_URL: process.env.NEXT_PUBLIC_API_GATEWAY_URL!,
        AWS_BACKEND_URL: process.env.AWS_BACKEND_URL!,
        NEXT_PUBLIC_GOOGLE_MAPS_API_KEY: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!,
      },
    });
  },
});
