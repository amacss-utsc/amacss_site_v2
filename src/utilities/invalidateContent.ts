import { revalidatePath, revalidateTag } from "next/cache"
import type { PayloadRequest } from "payload"

export function contentInvalidationHooks<Document>(
  tags: string[],
  paths: string[] | ((doc: Document) => string[]),
) {
  // Both Payload afterChange and afterDelete supply a doc. Using the same hooks
  // covers creates, edits, and deletes, including the daily unpin operation.
  // Cache invalidation happens after Payload has written the document. It must
  // never turn an otherwise successful admin save into a 500 response.
  const invalidate = ({ doc, req }: { doc: Document; req: PayloadRequest }) => {
    try {
      tags.forEach((tag) => revalidateTag(tag))
      const pathsToRevalidate = typeof paths === "function" ? paths(doc) : paths
      pathsToRevalidate.forEach((path) => revalidatePath(path))
    } catch (error) {
      req.payload.logger.error({
        err: error,
        msg: "Content cache invalidation failed after a Payload change",
      })
    }

  // covers creates, edits, deletes, and the daily past-ribbon update.
  const invalidate = ({ doc }: { doc: unknown }) => {
    tags.forEach((tag) => revalidateTag(tag, { expire: 0 }))
    paths.forEach((path) => revalidatePath(path))
    return doc
  }

  return {
    afterChange: [invalidate],
    afterDelete: [invalidate],
  }
}
