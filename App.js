import { StatusBar } from "expo-status-bar";
import { useState, useEffect } from "react";
import { View, StyleSheet, Dimensions, Text, TouchableWithoutFeedback } from "react-native";
import { Accelerometer } from "expo-sensors";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

const PLAYER_WIDTH = 50;
const PLAYER_HEIGHT = 50;

const BULLET_WIDTH = 10;
const BULLET_HEIGHT = 20;
const BULLET_SPEED = 8; 

export default function App() {
  const [playerX, setPlayerX] = useState((screenWidth - PLAYER_WIDTH) / 2);
  const [bullets, setBullets] = useState([]);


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
    const newBullet = {
      x: playerX + (PLAYER_WIDTH - BULLET_WIDTH) / 2,
      y: screenHeight - PLAYER_HEIGHT - 50,
    };
    setBullets((prev) => [...prev, newBullet]);
  };


  useEffect(() => {
    const interval = setInterval(() => {
      setBullets((prev) =>
        prev
          .map((b) => ({ ...b, y: b.y - BULLET_SPEED })) 
          .filter((b) => b.y > -BULLET_HEIGHT) 
      );
    }, 16); // ~60 FPS

    return () => clearInterval(interval);
  }, []);

  return (
    <TouchableWithoutFeedback onPress={handleBullet}>
      <View style={styles.container}>

        <View style={[styles.player, { left: playerX }]} />

        {bullets.map((b, index) => (
          <View key={index} style={[styles.bullet, { left: b.x, top: b.y }]} />
        ))}

        <Text style={styles.instruction}>Tilt device to move — tap to shoot</Text>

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
    paddingBottom: 60,
  },
  player: {
    position: "absolute",
    bottom: 20,
    width: PLAYER_WIDTH,
    height: PLAYER_HEIGHT,
    backgroundColor: "#FFF",
  },
  bullet: {
    position: "absolute",
    width: BULLET_WIDTH,
    height: BULLET_HEIGHT,
    backgroundColor: "#FFF",
  },
  instruction: {
    position: "absolute",
    top: 60,
    color: "#fff",
    fontSize: 14,
  },
});
