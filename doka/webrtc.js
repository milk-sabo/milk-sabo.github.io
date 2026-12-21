class WebRTCManager {
  constructor() {
    this.peer = null;
    this.clientId = null;
    this.hostId = null;
    this.isHost = false;
    this.roomCode = null;
    this.peers = new Map(); // peerId -> DataConnection

    this.onReady = () => {};
    this.onRoomJoined = () => {};
    this.onPeerConnected = () => {};
    this.onPeerDisconnected = () => {};
    this.onDataMessage = () => {};
    this.onStatus = () => {};
  }

  connectSignaling() {
    this.onStatus('พร้อมใช้งาน (Serverless WebRTC via PeerJS) เลือกอาชีพแล้วสร้าง/เข้าห้องได้เลย');
  }

  genRoomCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 5; i++) code += chars[Math.floor(Math.random() * chars.length)];
    return code;
  }

  createRoom() {
    const code = this.genRoomCode();
    const peerId = `DOKA-${code}`;
    this.onStatus('กำลังสร้างห้อง WebRTC...');

    this.peer = new Peer(peerId, {
      config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] }
    });

    this.peer.on('open', (id) => {
      this.isHost = true;
      this.clientId = id;
      this.hostId = id;
      this.roomCode = code;
      this.onReady(id);
      this.onRoomJoined(code, true);
      this.onStatus(`สร้างห้อง ${code} สำเร็จ! ส่งรหัสห้องให้เพื่อนเข้าร่วมได้เลย`);
    });

    this.peer.on('connection', (conn) => {
      if (this.peers.size >= 3) {
        conn.on('open', () => conn.close());
        return;
      }

      conn.on('open', () => {
        this.peers.set(conn.peer, conn);
        this.onPeerConnected(conn.peer);
      });

      conn.on('data', (data) => {
        this.onDataMessage(conn.peer, data);
      });

      conn.on('close', () => {
        this.peers.delete(conn.peer);
        this.onPeerDisconnected(conn.peer);
      });
    });

    this.peer.on('error', (err) => {
      if (err.type === 'unavailable-id') {
        // ถ้ารหัสห้องซ้ำ ให้สุ่มใหม่
        this.peer.destroy();
        this.createRoom();
      } else {
        this.onStatus(`⚠️ เกิดข้อผิดพลาด: ${err.message}`);
      }
    });
  }

  joinRoom(roomCode) {
    const code = (roomCode || '').trim().toUpperCase();
    if (!code) return;

    this.onStatus(`กำลังเชื่อมต่อเข้าห้อง ${code}...`);
    this.peer = new Peer(undefined, {
      config: { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] }
    });

    this.peer.on('open', (id) => {
      this.isHost = false;
      this.clientId = id;
      this.hostId = `DOKA-${code}`;
      this.roomCode = code;
      this.onReady(id);

      const conn = this.peer.connect(this.hostId, { reliable: true });

      conn.on('open', () => {
        this.peers.set(this.hostId, conn);
        this.onRoomJoined(code, false);
        this.onPeerConnected(this.hostId);
      });

      conn.on('data', (data) => {
        this.onDataMessage(this.hostId, data);
      });

      conn.on('close', () => {
        this.peers.delete(this.hostId);
        this.onPeerDisconnected(this.hostId);
        alert('การเชื่อมต่อกับ Host หลุด');
      });

      conn.on('error', () => {
        this.onStatus('⚠️ ไม่สามารถเชื่อมต่อกับห้องนี้ได้');
      });
    });

    this.peer.on('error', (err) => {
      if (err.type === 'peer-unavailable') {
        alert('ไม่พบห้องนี้ หรือ Host ปิดหน้าเว็บไปแล้ว');
        this.onStatus('⚠️ ไม่พบห้องนี้');
      } else {
        this.onStatus(`⚠️ เกิดข้อผิดพลาด: ${err.message}`);
      }
    });
  }

  sendToHost(payload) {
    const conn = this.peers.get(this.hostId);
    if (conn && conn.open) {
      conn.send(payload);
    }
  }

  broadcast(payload) {
    this.peers.forEach((conn) => {
      if (conn.open) {
        conn.send(payload);
      }
    });
  }
}