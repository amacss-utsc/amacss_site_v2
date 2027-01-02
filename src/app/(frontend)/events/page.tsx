import { EventsPage } from "@/components/Events/Page"
import { ErrDefault, FetchEvents } from "../_data"

export default async function Page() {
  const { events, error } = await FetchEvents({ limit: 40 })
  const eventsOrDefault = ErrDefault(error, events, [])

  return <EventsPage events={eventsOrDefault} />
}
