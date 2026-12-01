import { revalidatePath, revalidateTag } from "next/cache"
import type { PayloadRequest } from "payload"

export function contentInvalidationHooks(tags: string[], paths: string[]) {
  // Both Payload afterChange and afterDelete supply a doc. Using the same hooks
  // covers creates, edits, and deletes, including the daily unpin operation.
  // Cache invalidation happens after Payload has written the document. It must
  // never turn an otherwise successful admin save into a 500 response.
  const invalidate = ({ doc, req }: { doc: unknown; req: PayloadRequest }) => {
    try {
      tags.forEach((tag) => revalidateTag(tag))
      paths.forEach((path) => revalidatePath(path))
    } catch (error) {
      req.payload.logger.error({
        err: error,
        msg: "Content cache invalidation failed after a Payload change",
      })
    }

    return doc
  }

  return {
    afterChange: [invalidate],
    afterDelete: [invalidate],
  }
}
