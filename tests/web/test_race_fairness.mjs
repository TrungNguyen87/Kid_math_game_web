import test from "node:test";
import assert from "node:assert/strict";
import { RaceRoomManager } from "../../race-server.js";
import { ROUND_SECONDS } from "../../web/js/race-logic.js";

test("race answers belong to one player and one round, with scoring at recap only", t => {
  const rooms = new RaceRoomManager();
  const room = rooms.createRoom("Lan", { level: 0 });
  t.after(() => clearTimeout(room.timer));
  const host = room.players[0];
  const {player: guest} = rooms.joinRoom(room.code, "Nam");
  const action = (player, type, extra = {}) => rooms.handleMessage(null, {
    type, roomCode: room.code, playerId: player.id, playerToken: player.token, ...extra,
  });
  assert.equal(room.settings.level, 0);
  assert.notEqual(guest.token, host.token);
  assert.ok(!JSON.stringify(rooms.sanitizePlayers(room)).includes(host.token));
  action(guest, "start_game", {playerId: host.id});
  assert.equal(room.status, "waiting");
  action(host, "start_game");
  assert.equal(room.status, "countdown");
  clearTimeout(room.timer);
  rooms.startNextRound(room);
  const answer = room.questions[0].answerDisplay;
  const submission = {roundIndex:0, answer};
  action(host, "submit_answer", {...submission, roundIndex:1});
  action(host, "submit_answer", {...submission, playerToken:guest.token});
  action(host, "submit_answer", {...submission, answer:""});
  assert.equal(Object.keys(room.roundAnswers).length,0);
  action(host, "submit_answer", submission);
  action(host, "submit_answer", submission);
  assert.equal(room.events.filter(e=>e.data.type==="player_answered").length,1);
  assert.equal(rooms.sanitizePlayers(room)[0].score,0);
  const notice = room.events.at(-1).data;
  for (const field of ["answer","isCorrect","points","playerToken"]) assert.ok(!(field in notice));
  action(guest, "rematch");
  assert.equal(room.status,"in_round");
  room.roundStartTime = Date.now() - ROUND_SECONDS * 1000 - 20;
  action(guest, "submit_answer", submission);
  assert.equal(Object.keys(room.roundAnswers).length,1);
  rooms.endRound(room);
  assert.equal(host.correctCount,1);
  assert.ok(host.score>0);
  assert.equal(guest.score,0);
  assert.equal(room.events.at(-1).data.correctAnswer,answer);
});
