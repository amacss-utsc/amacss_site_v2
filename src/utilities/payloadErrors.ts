import type { Config } from "payload"

type AfterError = NonNullable<
  NonNullable<Config["hooks"]>["afterError"]
>[number]

export const payloadWarningLevels = {
  AuthenticationError: "warn",
  Forbidden: "warn",
  Locked: "warn",
  LockedAuth: "warn",
  MissingFile: "warn",
  NotFound: "warn",
  QueryError: "warn",
  UnauthorizedError: "warn",
  UnverifiedEmail: "warn",
  ValidationError: "warn",
} as const

const storageErrors: Record<string, string> = {
  ErrorDeletingFile: "Couldn't delete the file. Try again.",
  FileRetrievalError: "Couldn't retrieve the file. Try again.",
  FileUploadError: "Couldn't upload the file. Try again.",
}

const requestErrors: Record<string, string> = {
  GET: "Couldn't load the requested content. Try again.",
  PATCH: "Couldn't save the changes. Try again.",
  DELETE: "Couldn't delete the requested content. Try again.",
}

export const describePayloadError: AfterError = ({
  error,
  graphqlResult,
  req,
  result,
}) => {
  const cause =
    "originalError" in error && error.originalError instanceof Error
      ? error.originalError
      : error
  const status =
    "status" in cause && typeof cause.status === "number" ? cause.status : 500
  if (status < 500) return

  const message =
    storageErrors[cause.name] ??
    requestErrors[req.method ?? ""] ??
    "Couldn't complete the content request. Try again."

  if (graphqlResult) {
    return {
      graphqlResult: {
        ...graphqlResult,
        extensions: { statusCode: status },
        message,
      },
    }
  }
  if (result) {
    return { response: { errors: [{ message }] } }
  }
}
