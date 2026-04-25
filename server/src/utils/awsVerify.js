import { CognitoJwtVerifier } from 'aws-jwt-verify';
import { config } from '../config.js';

export const awsVerifierEnabled = Boolean(
  config.AWS_COGNITO_USER_POOL_ID && config.AWS_COGNITO_CLIENT_ID
);

const verifier = awsVerifierEnabled
  ? CognitoJwtVerifier.create({
      userPoolId: config.AWS_COGNITO_USER_POOL_ID,
      clientId: config.AWS_COGNITO_CLIENT_ID,
      tokenUse: config.AWS_COGNITO_TOKEN_USE,
    })
  : null;

export const verifyAwsToken = async (token) => {
  if (!verifier) throw new Error('AWS verifier is not configured');
  return verifier.verify(token);
};