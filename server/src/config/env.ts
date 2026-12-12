import { requireEnv } from "require-env-ts";

export const env = requireEnv({
    DB_HOST: "string",
    DB_PORT: "number",
    DB_NAME: "string",
    DB_USER: "string",
    DB_PASSWORD: "string"
});

