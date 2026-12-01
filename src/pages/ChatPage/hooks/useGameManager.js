import { generateUniqueId } from '../../../utils/uniqueIdGenerator';
import { formatDate, formatTime } from '../utils/timeFormat';
import { CHALLENGE_GAME_TYPES } from '../constants/challengeGames';
import { carRaceInitialData } from '../../../Games/CarRace';
import { battleShipInitialData } from '../../../Games/Battle_ship';
import { waterSortInitialData } from '../../../Games/WaterSort';
import { snakeLadderInitialData } from '../../../Games/SnakeLadder';
import { wordGameInitialData } from '../../../Games/WordGame';
import { spaceBattleInitialData } from '../../../Games/SpaceBattle';
import { jumpChickenInitialData } from '../../../Games/jumpChicken';
import { whackAMoleInitialData } from '../../../Games/whack_a_mole';
import { drawAndGuessInitialData } from '../../../Games/Draw & Guess';
import { challengeDrawInitialData } from '../../../Games/ChallengeDraw';
import { templeRunInitialData } from '../../../Games/Temple_run';
import { tinyFishingInitialData } from '../../../Games/tinyFishing';
import { tetriesInitialData } from '../../../Games/Tetries';
import { whoKnowsWhomInitialData } from '../../../Games/Who_Knows_Whom';
import { redLightGreenLightInitialData } from '../../../Games/redlight_Greenlight';
import { mathsQuizInitialData } from '../../../Games/MathsQuiz';
import { findTheMatchInitialData } from '../../../Games/FindTheMatch';

export default function useGameManager({
  socket,
  user,
  selectedUser,
  activeGameData,
  activeGameDataRef,
  setActiveGameData,
  setGameArenaOpen,
  setGameSelectorOpen,
  setMessages,
  moveChatToTop,
  messagesContainerRef
}) {
  const sendGameMoveMessage = (newGameData) => {
    if (!socket || !user || !user._id) return;
    const myId = String(user._id);
    const p1Id = String(newGameData.player1?.id || newGameData.player1Id || '');
    const p2Id = String(newGameData.player2?.id || newGameData.player2Id || '');
    const targetUserId = (myId === p1Id) ? p2Id : p1Id;
    const targetUsername = (myId === p1Id)
      ? (newGameData.player2?.username || selectedUser?.username || 'Player 2')
      : (newGameData.player1?.username || selectedUser?.username || 'Player 1');
    const conversationId = targetUserId || selectedUser?._id;
    if (!conversationId) return;

    if (newGameData.status === 'ended' || newGameData.status === 'declined') {
      activeGameDataRef.current = null;
      setActiveGameData(null);
      setGameArenaOpen(false);
    } else {
      activeGameDataRef.current = newGameData;
      setActiveGameData(newGameData);
      if (newGameData.status === 'active' && newGameData.mode !== 'chat') {
        setGameArenaOpen(true);
      }
    }

    moveChatToTop(conversationId);
    const msgId = generateUniqueId();
    const textToSend = `JUICY_GAME:${JSON.stringify(newGameData)}`;
    const newMessage = {
      id: msgId,
      text: textToSend,
      senderId: user._id,
      senderUsername: user.username,
      receiverId: conversationId,
      receiverUsername: targetUsername,
      roomId: [user._id, conversationId].sort().join('-'),
      timestamp: new Date().toISOString()
    };

    socket.emit('send_message', newMessage);

    setMessages(prev => {
      const updated = { ...prev };
      if (!updated[conversationId]) updated[conversationId] = [];

      const newMsg = {
        id: msgId,
        localId: msgId,
        sender: 'You',
        senderId: user._id,
        receiverId: conversationId,
        text: textToSend,
        timestamp: formatTime(new Date()),
        date: formatDate(new Date()),
        createdAt: new Date().toISOString(),
        read: false,
        readAt: null
      };

      // For in-chat games (mode === 'chat'): each move creates a new chat message bubble
      if (newGameData.mode === 'chat') {
        updated[conversationId].push(newMsg);
      } else {
        // For live / 3D Arena game messages: replace the existing message with the same gameId
        // so live game state updates don't create duplicate bubbles in the chat
        const existingGameIdx = updated[conversationId].findIndex(m => {
          if (!m.text || !m.text.startsWith('JUICY_GAME:')) return false;
          try {
            const json = m.text.slice(m.text.indexOf('{'));
            const d = JSON.parse(json);
            return d.gameId && newGameData.gameId && String(d.gameId) === String(newGameData.gameId);
          } catch { return false; }
        });

        if (existingGameIdx !== -1) {
          updated[conversationId] = [
            ...updated[conversationId].slice(0, existingGameIdx),
            newMsg,
            ...updated[conversationId].slice(existingGameIdx + 1)
          ];
        } else {
          updated[conversationId].push(newMsg);
        }
      }

      return updated;
    });

    if (messagesContainerRef.current) {
      setTimeout(() => {
        if (messagesContainerRef.current) {
          messagesContainerRef.current.scrollTop = messagesContainerRef.current.scrollHeight;
        }
      }, 50);
    }
  };



  // Helper: extract P1 score from gameData for any challenge game
  const extractP1Score = (gd) => {
    if (!gd) return 0;
    if (gd.p1Score !== undefined && gd.p1Score !== null) return Number(gd.p1Score);
    if (gd.p1FinalScore !== undefined && gd.p1FinalScore !== null) return Number(gd.p1FinalScore);
    if (gd.p1TotalScore !== undefined && gd.p1TotalScore !== null) return Number(gd.p1TotalScore);
    if (gd.p1ChallengeScore !== undefined && gd.p1ChallengeScore !== null) return Number(gd.p1ChallengeScore);
    if (gd.p1RoundWins !== undefined && gd.p1RoundWins !== null) return Number(gd.p1RoundWins);
    if (gd.rounds && gd.rounds.length > 0 && gd.rounds[0]?.p1Score !== null && gd.rounds[0]?.p1Score !== undefined) return Number(gd.rounds[0].p1Score);
    return 0;
  };

  // Helper: extract P2 score from gameData for any challenge game
  const extractP2Score = (gd) => {
    if (!gd) return 0;
    if (gd.p2Score !== undefined && gd.p2Score !== null) return Number(gd.p2Score);
    if (gd.p2FinalScore !== undefined && gd.p2FinalScore !== null) return Number(gd.p2FinalScore);
    if (gd.p2TotalScore !== undefined && gd.p2TotalScore !== null) return Number(gd.p2TotalScore);
    if (gd.p2RoundWins !== undefined && gd.p2RoundWins !== null) return Number(gd.p2RoundWins);
    if (gd.rounds && gd.rounds.length > 0 && gd.rounds[0]?.p2Score !== null && gd.rounds[0]?.p2Score !== undefined) return Number(gd.rounds[0].p2Score);
    return 0;
  };

  const handleCloseGameArena = () => {
    const currentActive = activeGameDataRef.current || activeGameData;
    if (!currentActive) { setGameArenaOpen(false); return; }

    const isChallenge = CHALLENGE_GAME_TYPES.includes(currentActive.gameType);
    if (isChallenge) {
      // Challenge games are turn-based solo plays / challenge cards.
      // Auto-closing or closing the arena window should NEVER emit an "ended" message,
      // which overwrites existing round scores with null/0 and triggers false 0-0 Draw matches.
      activeGameDataRef.current = null;
      setActiveGameData(null);
      setGameArenaOpen(false);
      return;
    }

    if (currentActive.status === 'invited' || currentActive.status === 'finished') {
      activeGameDataRef.current = null;
      setActiveGameData(null);
      setGameArenaOpen(false);
      return;
    }

    if (currentActive.status === 'active') {
      const endedGameData = {
        ...currentActive,
        status: 'ended',
        endedBy: user?._id,
        endedByUsername: user?.username
      };
      sendGameMoveMessage(endedGameData);
    } else {
      activeGameDataRef.current = null;
      setActiveGameData(null);
      setGameArenaOpen(false);
    }
  };

  const handleGameMove = (newGameData) => {
    const isChallenge = CHALLENGE_GAME_TYPES.includes(newGameData.gameType);
    const isP1 = String(newGameData.player1?.id || newGameData.player1Id || '') === String(user?._id);

    // Detect P1 phase completion in challenge games → auto-close arena, send challenge message
    const isP1ChallengeSend = isChallenge && isP1 &&
      (newGameData.phase === 'p2_challenge' ||
       (newGameData.status === 'invited' && (newGameData.p1Score !== null && newGameData.p1Score !== undefined)));

    if (isP1ChallengeSend) {
      activeGameDataRef.current = null;
      setActiveGameData(null);
      setGameArenaOpen(false);
      sendGameMoveMessage(newGameData);
      return;
    }

    // Detect P2 phase completion / match finish in challenge games → auto-close arena, send finished
    const isGameFinished = isChallenge &&
      (newGameData.status === 'finished' ||
       newGameData.phase === 'finished' ||
       newGameData.p2Done === true);

    if (isGameFinished) {
      const p1Score = Number(newGameData.p1Score ?? newGameData.p1FinalScore ?? newGameData.p1TotalScore ?? newGameData.p1ChallengeScore ?? extractP1Score(newGameData) ?? 0);
      const p2Score = Number(newGameData.p2Score ?? newGameData.p2FinalScore ?? newGameData.p2TotalScore ?? extractP2Score(newGameData) ?? 0);
      let winnerId = newGameData.winnerId;
      if (!winnerId || winnerId === 'null' || winnerId === 'undefined' || (winnerId === 'draw' && p1Score !== p2Score)) {
        if (p2Score > p1Score) winnerId = newGameData.player2?.id || newGameData.player2Id;
        else if (p1Score > p2Score) winnerId = newGameData.player1?.id || newGameData.player1Id;
        else winnerId = 'draw';
      }
      const finishedData = {
        ...newGameData,
        status: 'finished',
        phase: 'finished',
        winnerId,
        p1Score,
        p2Score,
        p1TotalScore: p1Score,
        p2TotalScore: p2Score,
        p1FinalScore: p1Score,
        p2FinalScore: p2Score,
      };
      activeGameDataRef.current = null;
      setActiveGameData(null);
      setGameArenaOpen(false);
      sendGameMoveMessage(finishedData);
      return;
    }

    activeGameDataRef.current = newGameData;
    setActiveGameData(newGameData);
    sendGameMoveMessage(newGameData);
  };

  const handleAcceptGame = (activeData) => {
    activeGameDataRef.current = activeData;
    setActiveGameData(activeData);
    if (activeData?.mode !== 'chat') {
      setGameArenaOpen(true);
    }
    sendGameMoveMessage(activeData);
  };

  const handleSelectGame = (gameType, mode = 'live') => {
    setGameSelectorOpen(false);

    const p1 = { id: user._id, username: user.username };
    const p2 = { id: selectedUser._id, username: selectedUser.username };
    const gameId = generateUniqueId();

    let initialGameData = {};
    if (gameType === 'tictactoe') {
      initialGameData = {
        gameType: 'tictactoe',
        status: 'invited',
        gameId,
        player1: p1,
        player2: p2
      };
    } else if (gameType === 'truthordare') {
      initialGameData = {
        gameType: 'truthordare',
        status: 'invited',
        gameId,
        player1: p1,
        player2: p2
      };
    } else if (gameType === 'rps') {
      initialGameData = {
        gameType: 'rps',
        status: 'invited',
        gameId,
        player1: p1,
        player2: p2,
        player1Id: user._id,
        player2Id: selectedUser._id,
        player1Selected: false,
        player2Selected: false,
        scores: { [p1.id]: 0, [p2.id]: 0 },
        p1Score: 0,
        p2Score: 0
      };
    } else if (gameType === 'dotsandboxes') {
      const p1Id = String(p1?.id || user?._id || '');
      const p2Id = String(p2?.id || selectedUser?._id || '');
      initialGameData = {
        gameType: 'dotsandboxes',
        status: 'invited',
        gameId,
        player1: p1,
        player2: p2,
        player1Id: p1Id,
        player2Id: p2Id,
        hLines: Array(12).fill(false),
        vLines: Array(12).fill(false),
        boxOwners: Array(9).fill(null),
        scores: { [p1Id]: 0, [p2Id]: 0 },
        turnPlayerId: p1Id
      };
    } else if (gameType === 'memorygame') {
      const CARD_EMOJIS = ['🍎', '🍊', '🍋', '🍇', '🍓', '🍒', '🥝', '🍑'];
      const cards = [...CARD_EMOJIS, ...CARD_EMOJIS].map((emoji, i) => ({ id: i, emoji, matched: false }));
      for (let i = cards.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [cards[i], cards[j]] = [cards[j], cards[i]];
      }
      initialGameData = {
        gameType: 'memorygame',
        status: 'invited',
        gameId,
        player1: p1,
        player2: p2,
        cards,
        flipped: [],
        matched: [],
        scores: { [p1.id]: 0, [p2.id]: 0 },
        turnPlayerId: p1.id
      };
    } else if (gameType === 'highstriker') {
      initialGameData = {
        gameType: 'highstriker',
        status: 'active',
        gameId,
        player1: p1,
        player2: p2,
        rounds: [],
        currentRound: 0,
        p1RoundWins: 0,
        p2RoundWins: 0,
        phase: 'p1',
        p1Hit: null,
        p2Hit: null,
        p1Score: null,
        p2Score: null,
        turnPlayerId: p1.id,
        challengerId: p1.id
      };
    } else if (gameType === 'fallingboxes') {
      initialGameData = {
        gameType: 'fallingboxes',
        status: 'active',
        gameId,
        player1: p1,
        player2: p2,
        rounds: [],
        currentRound: 0,
        p1TotalScore: 0,
        p2TotalScore: 0,
        p1Score: null,
        p2Score: null,
        phase: 'p1',
        p1RoundScore: null,
        p2RoundScore: null,
        board: Array(6).fill(null).map(() => Array(7).fill(null)),
        turnPlayerId: p1.id,
        challengerId: p1.id
      };
    } else if (gameType === 'mathsquiz') {
      initialGameData = {
        ...mathsQuizInitialData(p1, p2),
        gameId
      };
    } else if (gameType === 'findthematch') {
      initialGameData = {
        ...findTheMatchInitialData(p1, p2),
        gameId
      };
    } else if (gameType === 'whoknowswhom') {
      initialGameData = {
        ...whoKnowsWhomInitialData(p1, p2),
        gameId
      };
    } else if (gameType === 'redlight_greenlight') {
      initialGameData = {
        ...redLightGreenLightInitialData(p1, p2),
        gameId
      };
    } else if (gameType === 'fruitcutting') {
      initialGameData = {
        gameType: 'fruitcutting',
        status: 'active',
        gameId,
        player1: p1,
        player2: p2,
        rounds: [],
        currentRound: 0,
        p1TotalScore: 0,
        p2TotalScore: 0,
        p1Score: null,
        p2Score: null,
        phase: 'p1',
        p1RoundScore: null,
        p2RoundScore: null,
        turnPlayerId: p1.id,
        challengerId: p1.id
      };
    } else if (gameType === 'fluffyjump') {
      initialGameData = {
        gameType: 'fluffyjump',
        status: 'active',
        gameId,
        player1: p1,
        player2: p2,
        rounds: [],
        currentRound: 0,
        p1TotalScore: 0,
        p2TotalScore: 0,
        p1Score: null,
        p2Score: null,
        phase: 'p1',
        p1RoundScore: null,
        p2RoundScore: null,
        turnPlayerId: p1.id,
        challengerId: p1.id
      };
    } else if (gameType === 'beerpong') {
      initialGameData = {
        gameType: 'beerpong',
        status: 'active',
        gameId,
        player1: p1,
        player2: p2,
        rounds: [],
        currentRound: 0,
        p1TotalScore: 0,
        p2TotalScore: 0,
        p1Score: null,
        p2Score: null,
        phase: 'p1',
        p1RoundScore: null,
        p2RoundScore: null,
        turnPlayerId: p1.id,
        challengerId: p1.id
      };
    } else if (gameType === 'miniarchery') {
      initialGameData = {
        gameType: 'miniarchery',
        status: 'active',
        gameId,
        player1: p1,
        player2: p2,
        rounds: [],
        currentRound: 0,
        p1TotalScore: 0,
        p2TotalScore: 0,
        p1Score: null,
        p2Score: null,
        phase: 'p1',
        p1RoundScore: null,
        p2RoundScore: null,
        turnPlayerId: p1.id,
        challengerId: p1.id
      };
    } else if (gameType === 'pogobowling') {
      initialGameData = {
        gameType: 'pogobowling',
        status: 'active',
        gameId,
        player1: p1,
        player2: p2,
        rounds: [],
        currentRound: 0,
        p1TotalScore: 0,
        p2TotalScore: 0,
        p1Score: null,
        p2Score: null,
        phase: 'p1',
        p1RoundScore: null,
        p2RoundScore: null,
        turnPlayerId: p1.id,
        challengerId: p1.id
      };
    } else if (gameType === 'minigolf') {
      initialGameData = {
        gameType: 'minigolf',
        status: 'active',
        gameId,
        player1: p1,
        player2: p2,
        rounds: [],
        currentRound: 0,
        p1TotalScore: 0,
        p2TotalScore: 0,
        p1Score: null,
        p2Score: null,
        phase: 'p1',
        p1RoundScore: null,
        p2RoundScore: null,
        turnPlayerId: p1.id,
        challengerId: p1.id
      };
    } else if (gameType === 'carrace') {
      const initialGameData = {
        ...carRaceInitialData(p1, p2),
        gameId
      };
      setActiveGameData(initialGameData);
      setGameArenaOpen(true);
      return;
    } else if (gameType === 'battleship') {
      initialGameData = {
        ...battleShipInitialData(p1, p2),
        gameId
      };
    } else if (gameType === 'watersort') {
      const initialGameData = {
        ...waterSortInitialData(p1, p2),
        gameId
      };
      setActiveGameData(initialGameData);
      setGameArenaOpen(true);
      return;
    } else if (gameType === 'snakeladder') {
      initialGameData = {
        ...snakeLadderInitialData(p1, p2),
        gameId
      };
    } else if (gameType === 'wordgame') {
      const initialGameData = {
        ...wordGameInitialData(p1, p2),
        gameId
      };
      setActiveGameData(initialGameData);
      setGameArenaOpen(true);
      return;
    } else if (gameType === 'spacebattle') {
      const initialGameData = {
        ...spaceBattleInitialData(p1, p2),
        gameId
      };
      setActiveGameData(initialGameData);
      setGameArenaOpen(true);
      return;
    } else if (gameType === 'jumpchicken') {
      const initialGameData = {
        ...jumpChickenInitialData(p1, p2),
        gameId
      };
      setActiveGameData(initialGameData);
      setGameArenaOpen(true);
      return;
    } else if (gameType === 'whackamole') {
      const initialGameData = {
        ...whackAMoleInitialData(p1, p2),
        gameId
      };
      setActiveGameData(initialGameData);
      setGameArenaOpen(true);
      return;
    } else if (gameType === 'drawandguess') {
      const initialGameData = {
        ...drawAndGuessInitialData(p1, p2),
        gameId
      };
      setActiveGameData(initialGameData);
      setGameArenaOpen(true);
      return;
    } else if (gameType === 'templerun') {
      const initialGameData = {
        ...templeRunInitialData(p1, p2),
        gameId
      };
      setActiveGameData(initialGameData);
      setGameArenaOpen(true);
      return;
    } else if (gameType === 'challengedraw') {
      const initialGameData = {
        ...challengeDrawInitialData(p1, p2),
        gameId
      };
      setActiveGameData(initialGameData);
      setGameArenaOpen(true);
      return;
    } else if (gameType === 'tinyfishing') {
      const initialGameData = {
        ...tinyFishingInitialData(p1, p2),
        gameId
      };
      setActiveGameData(initialGameData);
      setGameArenaOpen(true);
      return;
    } else if (gameType === 'tetries' || gameType === 'tetris') {
      const initialGameData = {
        ...tetriesInitialData(p1, p2),
        gameId
      };
      setActiveGameData(initialGameData);
      setGameArenaOpen(true);
      return;
    }

    // For challenge games, P1 plays first locally – don't send invite yet
    if (CHALLENGE_GAME_TYPES.includes(initialGameData.gameType)) {
      initialGameData.status = 'active';
      initialGameData.turnPlayerId = p1.id;
      initialGameData.challengerId = p1.id;
      setActiveGameData(initialGameData);
      setGameArenaOpen(true);
      return;
    }

    // For Play While Chat games: stay in chat and send invite directly
    if (mode === 'chat' || initialGameData.mode === 'chat') {
      initialGameData.mode = 'chat';
      activeGameDataRef.current = initialGameData;
      setActiveGameData(initialGameData);
      sendGameMoveMessage(initialGameData);
      return;
    }

    // For live games (head-to-head realtime):
    // Open GameArena3D on Player 1's screen immediately in waiting state,
    // and send the invite message to Player 2. Both players play live in GameArena3D!
    setActiveGameData(initialGameData);
    setGameArenaOpen(true);
    sendGameMoveMessage(initialGameData);
  };

  return {
    sendGameMoveMessage,
    extractP1Score,
    extractP2Score,
    handleCloseGameArena,
    handleGameMove,
    handleAcceptGame,
    handleSelectGame
  };
}
