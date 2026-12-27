import { useCallback, useEffect, useRef, useState } from "react";

export default function useLiveMatch(matchId, initialMatch) {
  const [match, setMatch] = useState(initialMatch);
  const [balls, setBalls] = useState([]);
  const [commentary, setCommentary] = useState([]);
  const [messages, setMessages] = useState([]);
  const [viewers, setViewers] = useState({ current: 0, peak: 0 });
  const [connection, setConnection] = useState("connecting");

  const lastSeq = useRef(initialMatch?.currentSequence || 0);
  const retry = useRef(0);

  // Update match data without allowing the sequence to move backwards.
  useEffect(() => {
    if (!initialMatch) return;

    setMatch(initialMatch);

    lastSeq.current = Math.max(
      lastSeq.current,
      initialMatch.currentSequence || 0,
    );
  }, [initialMatch]);

  // Connect only after the initial match has loaded.
  useEffect(() => {
    if (!matchId || !initialMatch?._id) return;

    let socket;
    let timer;
    let closed = false;

    const connect = () => {
      if (closed) return;

      setConnection(retry.current ? "reconnecting" : "connecting");

      const base = import.meta.env.VITE_WS_URL || "ws://localhost:4000";

      const viewer =
        sessionStorage.getItem("krikbuzz_viewer") ||
        (() => {
          const id = crypto.randomUUID();
          sessionStorage.setItem("krikbuzz_viewer", id);
          return id;
        })();

      const since = lastSeq.current;

      socket = new WebSocket(
        `${base}/ws?matchId=${encodeURIComponent(matchId)}&since=${since}&v=${encodeURIComponent(viewer)}`,
      );

      socket.onopen = () => {
        retry.current = 0;
        setConnection("connected");
      };

      socket.onmessage = ({ data }) => {
        let event;

        try {
          event = JSON.parse(data);
        } catch {
          return;
        }

        if (event.type === "ball") {
          const seq = Number(event.seq);

          if (!Number.isFinite(seq) || seq <= lastSeq.current) return;

          lastSeq.current = seq;

          setBalls((old) => [event, ...old].slice(0, 60));

          setMatch((old) => {
            if (!old) return old;

            const cards = [...(old.cards || [])];
            const index = Math.max(0, (event.innings || old.innings || 1) - 1);

            if (event.score && cards[index]) {
              cards[index] = {
                ...cards[index],
                ...event.score,
              };
            }

            return {
              ...old,
              cards,
              innings: event.innings || old.innings,
              currentSequence: seq,
              status: "live",
            };
          });
        } else if (event.type === "viewers") {
          setViewers({
            current: event.current || 0,
            peak: event.peak || 0,
          });
        } else if (event.type === "chat") {
          setMessages((old) => [...old, event].slice(-50));
        } else if (event.type === "commentary") {
          setCommentary((old) =>
            [
              {
                ...event,
                id: `${event.ballSeq}-${event.text}`,
              },
              ...old,
            ].slice(0, 30),
          );
        }
      };

      socket.onclose = () => {
        if (closed) return;

        setConnection("reconnecting");

        retry.current += 1;

        timer = setTimeout(
          connect,
          Math.min(1000 * 2 ** Math.min(retry.current, 5), 15000),
        );
      };

      socket.onerror = () => {
        socket?.close();
      };
    };

    connect();

    return () => {
      closed = true;
      clearTimeout(timer);
      socket?.close();
    };
  }, [matchId, initialMatch?._id]);

  const updateMatch = useCallback((next) => setMatch(next), []);

  return {
    match,
    updateMatch,
    balls,
    commentary,
    messages,
    viewers,
    connection,
    lastSeq: lastSeq.current,
  };
}
