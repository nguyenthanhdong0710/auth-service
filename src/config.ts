import "dotenv/config";

function required(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Please define the ${name} environment variable`);
  }

  return value;
}

export const config = {
  port: Number(process.env.PORT || 4000),
  mongodbUri: required("MONGODB_URI"),
  apiKey: required("API_KEY"),
};
