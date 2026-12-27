// One promise chain per client: live events queue behind the replay, so nothing races or reorders.
export function createSession({
  since,
  fetchAfter,
  send,
  onError,
  maxPending = 1000,
}) {
  let last = since,
    pending = 0;
  async function replay() {
    let batch;
    do {
      batch = await fetchAfter(last);
      for (const ball of batch) {
        send({ ...ball, type: "ball" });
        last = ball.seq;
      }
    } while (batch.length);
  }
  let queue = replay()
    .then(() => send({ type: "replay_complete", lastSeq: last }))
    .catch(onError);
  return {
    push(event) {
      if (++pending > maxPending) return onError(new Error("client too slow"));
      queue = queue
        .then(async () => {
          pending--;
          if (event.type !== "ball") return send(event);
          if (event.seq > last + 1) await replay(); // fill a lost or reordered message
          if (event.seq > last) {
            send(event);
            last = event.seq;
          }
        })
        .catch(onError);
    },
    idle: () => queue,
  };
}
