const clientsBySession = new Map(); // sessionToken -> Set<res>

function addClient(sessionToken, res) {
  let set = clientsBySession.get(sessionToken);
  if (!set) {
    set = new Set();
    clientsBySession.set(sessionToken, set);
  }
  set.add(res);

  const heartbeat = setInterval(() => {
    try {
      res.write(': ping\n\n');
    } catch (_) {
      removeClient(sessionToken, res);
    }
  }, 25000);

  res.on('close', () => {
    clearInterval(heartbeat);
    removeClient(sessionToken, res);
  });
}

function removeClient(sessionToken, res) {
  const set = clientsBySession.get(sessionToken);
  if (!set) return;
  set.delete(res);
  if (set.size === 0) {
    clientsBySession.delete(sessionToken);
  }
}

function pushMessage(sessionToken, payload) {
  const set = clientsBySession.get(sessionToken);
  if (!set || set.size === 0) return 0;

  let delivered = 0;
  const data = 'data: ' + JSON.stringify(payload) + '\n\n';
  for (const res of set) {
    try {
      res.write(data);
      delivered++;
    } catch (_) {
      removeClient(sessionToken, res);
    }
  }
  return delivered;
}

module.exports = {
  addClient,
  pushMessage,
};
