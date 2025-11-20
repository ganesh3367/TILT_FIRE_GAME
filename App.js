import { StatusBar } from "expo-status-bar";
import { useState, useEffect } from "react";
import { View, StyleSheet, Dimensions, Text, TouchableWithoutFeedback } from "react-native";
import { Accelerometer } from "expo-sensors";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

const PLAYER_WIDTH = 50;
const PLAYER_HEIGHT = 50;

const BULLET_WIDTH = 10;
const BULLET_HEIGHT = 20;
const BULLET_SPEED = 10;

const BLOCK_WIDTH = 50;
const BLOCK_HEIGHT = 50;
const BLOCK_SPEED = 4;

export default function App() {
  const [playerX, setPlayerX] = useState((screenWidth - PLAYER_WIDTH) / 2);
  const [bullets, setBullets] = useState([]);
  const [blocks, setBlocks] = useState([]);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    Accelerometer.setUpdateInterval(100);
    const subscription = Accelerometer.addListener(({ x }) => {
      const delta = x * 30;
      setPlayerX((prev) => {
        let next = prev + delta;
        next = Math.max(0, Math.min(next, screenWidth - PLAYER_WIDTH));
        return next;
      });
    });

    return () => subscription.remove();
  }, []);

  const handleBullet = () => {
    if (gameOver) return;

    const newBullet = {
      x: playerX + (PLAYER_WIDTH - BULLET_WIDTH) / 2,
      y: screenHeight - PLAYER_HEIGHT - 50,
    };
    setBullets((prev) => [...prev, newBullet]);
  };

  useEffect(() => {
    const interval = setInterval(() => {
      if (gameOver) return;

      setBullets((prev) =>
        prev
          .map((b) => ({ ...b, y: b.y - BULLET_SPEED }))
          .filter((b) => b.y > -50)
      );
    }, 16);

    return () => clearInterval(interval);
  }, [gameOver]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (gameOver) return;

      const newBlock = {
        x: Math.random() * (screenWidth - BLOCK_WIDTH),
        y: -BLOCK_HEIGHT,
      };
      setBlocks((prev) => [...prev, newBlock]);
    }, 1200);

    return () => clearInterval(interval);
  }, [gameOver]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (gameOver) return;

      setBlocks((prevBlocks) =>
        prevBlocks
          .map((b) => ({ ...b, y: b.y + BLOCK_SPEED }))
          .filter((b) => b.y < screenHeight + 50)
      );
    }, 16);

    return () => clearInterval(interval);
  }, [gameOver]);

  useEffect(() => {
    if (gameOver) return;


    bullets.forEach((bullet) => {
      blocks.forEach((block) => {
        if (
          bullet.x < block.x + BLOCK_WIDTH &&
          bullet.x + BULLET_WIDTH > block.x &&
          bullet.y < block.y + BLOCK_HEIGHT &&
          bullet.y + BULLET_HEIGHT > block.y
        ) {
          setBlocks((prev) => prev.filter((b) => b !== block));
          setBullets((prev) => prev.filter((b) => b !== bullet));
          setScore((s) => s + 1);
        }
      });
    });

    blocks.forEach((block) => {
      if (
        playerX < block.x + BLOCK_WIDTH &&
        playerX + PLAYER_WIDTH > block.x &&
        screenHeight - PLAYER_HEIGHT - 20 < block.y + BLOCK_HEIGHT
      ) {
        setGameOver(true);
      }
    });
  });

  const restartGame = () => {
    setGameOver(false);
    setBlocks([]);
    setBullets([]);
    setScore(0);
  };

  return (
    <TouchableWithoutFeedback onPress={handleBullet}>
      <View style={styles.container}>
        <View style={[styles.player, { left: playerX }]} />
        {bullets.map((b, index) => (
          <View key={index} style={[styles.bullet, { left: b.x, top: b.y }]} />
        ))}
        {blocks.map((b, index) => (
          <View key={index} style={[styles.block, { left: b.x, top: b.y }]} />
        ))}
        <Text style={styles.score}>Score: {score}</Text>

        {gameOver && (
          <View style={styles.gameOverBox}>
            <Text style={styles.gameOverText}>GAME OVER</Text>
            <Text style={styles.restart} onPress={restartGame}>Tap To Restart</Text>
          </View>
        )}

        <StatusBar style="auto" />
      </View>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    justifyContent: "flex-end",
    alignItems: "center",
  },
  player: {
    position: "absolute",
    bottom: 20,
    width: PLAYER_WIDTH,
    height: PLAYER_HEIGHT,
    backgroundColor: "#0f0",
    borderRadius: 10,
  },
  bullet: {
    position: "absolute",
    width: BULLET_WIDTH,
    height: BULLET_HEIGHT,
    backgroundColor: "#fff",
  },
  block: {
    position: "absolute",
    width: BLOCK_WIDTH,
    height: BLOCK_HEIGHT,
    backgroundColor: "red",
    borderRadius: 8,
  },
  score: {
    position: "absolute",
    top: 40,
    fontSize: 22,
    color: "#fff",
    fontWeight: "bold",
  },
  gameOverBox: {
    position: "absolute",
    top: screenHeight / 2 - 80,
    backgroundColor: "#111",
    padding: 20,
    borderRadius: 10,
  },
  gameOverText: {
    color: "red",
    fontSize: 28,
    fontWeight: "bold",
    textAlign: "center",
  },
  restart: {
    marginTop: 10,
    color: "#fff",
    fontSize: 16,
    textAlign: "center",
  },
});
