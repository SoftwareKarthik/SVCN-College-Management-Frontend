import { useEffect, useState } from "react";
import { api } from "../../api";
import { useLive } from "../../useLive";

export function useEvents(type) {
  const [events, setEvents] = useState([]);
  const load = () => api("/public/events").then(setEvents).catch(() => {});
  useEffect(() => { load(); }, []);
  useLive(load);
  return type ? events.filter((e) => e.type === type) : events;
}
