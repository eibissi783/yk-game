import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const SAFE_MIN_MS = 5000;
const SAFE_MAX_MS = 8000;
const DANGER_MIN_MS = 2200;
const DANGER_MAX_MS = 3200;

const SAFE_IMAGES = [
  "/images/safe1.JPEG",
  "/images/safe2.JPEG",
  "/images/safe3.JPEG",
  "/images/safe4.JPEG",
  "/images/safe5.JPEG",
  "/images/safe6.JPEG",
  "/images/safe7.JPEG",
  "/images/safe8.JPEG",
  "/images/safe9.JPEG",
];

const DANGER_SET = [
  { src: "/images/danger1.JPEG", text: "쓰다듬어주셔서 감사합니다~" },
  { src: "/images/danger2.JPEG", text: "님 뭐함?" },
  { src: "/images/danger3.JPEG", text: "나도 쓰다듬을래" },
];

const HAND_OPTIONS = ["🫳🏻", "🤏🏻", "👈🏻", "🤚🏻"];

function rand(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export default function App() {
  const [isDanger, setIsDanger] = useState(false);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isSelecting, setIsSelecting] = useState(true);

  const [selectedSafeImage, setSelectedSafeImage] = useState(SAFE_IMAGES[0]);
  const [selectedDanger, setSelectedDanger] = useState(DANGER_SET[0]);
  const [selectedHand, setSelectedHand] = useState("🫳🏻");

  const [handVisible, setHandVisible] = useState(false);
  const [handPos, setHandPos] = useState({ x: 50, y: 50 });
  const [handAnimKey, setHandAnimKey] = useState(0);

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const handTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isHorizontalHand = ["🫳🏻", "🤏🏻", "👈🏻"].includes(selectedHand);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      if (handTimerRef.current) clearTimeout(handTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (isSelecting || gameOver) return;

    const delay = isDanger
      ? rand(DANGER_MIN_MS, DANGER_MAX_MS)
      : rand(SAFE_MIN_MS, SAFE_MAX_MS);

    timeoutRef.current = setTimeout(() => {
      setIsDanger((prev) => {
        const next = !prev;
        if (next) setSelectedDanger(DANGER_SET[rand(0, DANGER_SET.length - 1)]);
        return next;
      });
    }, delay);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [isDanger, gameOver, isSelecting]);

  const restartGame = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (handTimerRef.current) clearTimeout(handTimerRef.current);
    setScore(0);
    setGameOver(false);
    setIsDanger(false);
    setHandVisible(false);
    setSelectedSafeImage(SAFE_IMAGES[rand(0, SAFE_IMAGES.length - 1)]);
    setSelectedDanger(DANGER_SET[rand(0, DANGER_SET.length - 1)]);
  };

  const handleSelectHand = (hand: string) => {
    setSelectedHand(hand);
    setIsSelecting(false);
    restartGame();
  };

  const handlePetClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isSelecting || gameOver) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    setHandPos({ x, y });
    setHandVisible(true);
    setHandAnimKey((prev) => prev + 1);

    if (handTimerRef.current) clearTimeout(handTimerRef.current);
    handTimerRef.current = setTimeout(() => setHandVisible(false), 320);

    if (isDanger) {
      setGameOver(true);
      return;
    }
    setScore((prev) => prev + 1);
  };

  if (isSelecting) {
    return (
      <div style={{
        minHeight: "100svh",
        background: "white",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "40px",
      }}>
        <div style={{ fontSize: "32px", fontWeight: "bold" }}>손 선택</div>
        <div style={{ display: "flex", gap: "24px", flexWrap: "wrap", justifyContent: "center" }}>
          {HAND_OPTIONS.map((hand) => (
            <button
              key={hand}
              onClick={() => handleSelectHand(hand)}
              style={{
                width: "120px",
                height: "120px",
                fontSize: "56px",
                borderRadius: "24px",
                border: "2px solid #e5e7eb",
                background: "#f9fafb",
                cursor: "pointer",
                transition: "transform 0.15s",
              }}
              onMouseEnter={e => (e.currentTarget.style.transform = "scale(1.1)")}
              onMouseLeave={e => (e.currentTarget.style.transform = "scale(1)")}
            >
              {hand}
            </button>
          ))}
        </div>
      </div>
    );
  }

  const currentSrc = isDanger ? selectedDanger.src : selectedSafeImage;

  return (
    <div style={{
      minHeight: "100svh",
      background: "#000",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }}>
      {/*
        ✅ 핵심 수정:
        - 컨테이너를 max-width 390px + aspect-ratio 9/16으로 고정
        - position: relative로 내부 레이어 기준점 확립
        - overflow: hidden으로 이미지 잘라냄
      */}
      <div style={{
        position: "relative",
        width: "100%",
        maxWidth: "390px",
        aspectRatio: "9 / 16",
        overflow: "hidden",
        background: "#000",
      }}>
        {/* 스코어 */}
        <div style={{
          position: "absolute",
          top: "16px",
          left: "16px",
          zIndex: 30,
          background: "rgba(255,255,255,0.85)",
          borderRadius: "12px",
          padding: "4px 14px",
          fontSize: "36px",
          fontWeight: "bold",
          color: "#000",
        }}>
          {score}
        </div>

        {/* 이미지 레이어 — z-index 1 */}
        <motion.img
          key={currentSrc}
          src={currentSrc}
          alt=""
          initial={{ opacity: 0.92 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.2 }}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",   // ✅ cover지만 이제 컨테이너가 9:16으로 고정되어 있어 적절히 채워짐
            zIndex: 1,
            userSelect: "none",
            pointerEvents: "none", // ✅ 이미지가 클릭 이벤트 가로채지 못하도록
          }}
          draggable={false}
        />

        {/* 클릭 영역 — z-index 10, 이미지 위에 완전히 덮음 */}
        <div
          onClick={handlePetClick}
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 10,
            cursor: "pointer",
          }}
        />

        {/* 손 이모지 — z-index 20 */}
        {handVisible && (
          <motion.div
            key={handAnimKey}
            style={{
              position: "absolute",
              left: `${handPos.x}%`,
              top: `${handPos.y}%`,
              transform: "translate(-50%, -70%)",
              fontSize: "60px",
              zIndex: 20,
              pointerEvents: "none",
            }}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={
              isHorizontalHand
                ? { opacity: 1, scale: 1, x: [18, -18] }
                : { opacity: 1, scale: 1, y: [-18, 18] }
            }
            transition={{ duration: 0.22, ease: "easeOut" }}
          >
            {selectedHand}
          </motion.div>
        )}

        {/* 말풍선 — z-index 30 */}
        <AnimatePresence>
          {isDanger && !gameOver && (
            <motion.div
              key="bubble"
              style={{
                position: "absolute",
                top: "10%",
                left: "20%",
                transform: "translateX(-50%)",
                zIndex: 30,
                pointerEvents: "none",
              }}
              initial={{ opacity: 0, scale: 0.7, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.7, y: -10 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
            >
              <div style={{
                position: "relative",
                background: "white",
                border: "3px solid #222",
                borderRadius: "24px",
                padding: "16px 28px",
                fontSize: "22px",
                fontWeight: "bold",
                whiteSpace: "nowrap",
                color: "#000",
              }}>
                {selectedDanger.text}
                {/* 말풍선 꼬리 테두리 */}
                <div style={{
                  position: "absolute",
                  bottom: "-23px",
                  left: "50%",
                  transform: "translateX(-50%)",
                  width: 0,
                  height: 0,
                  borderLeft: "14px solid transparent",
                  borderRight: "14px solid transparent",
                  borderTop: "22px solid #222",
                }} />
                {/* 말풍선 꼬리 흰색 */}
                <div style={{
                  position: "absolute",
                  bottom: "-17px",
                  left: "50%",
                  transform: "translateX(-50%)",
                  width: 0,
                  height: 0,
                  borderLeft: "11px solid transparent",
                  borderRight: "11px solid transparent",
                  borderTop: "18px solid white",
                }} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 게임 오버 — z-index 40 */}
        {gameOver && (
          <div style={{
            position: "absolute",
            inset: 0,
            zIndex: 40,
            background: "rgba(0,0,0,0.5)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "16px",
          }}>
            <div style={{ fontSize: "32px", fontWeight: "bold", color: "white" }}>GAME OVER</div>
            <div style={{ fontSize: "20px", color: "white" }}>점수: {score}</div>
            <button
              onClick={restartGame}
              style={{
                background: "white",
                border: "none",
                borderRadius: "10px",
                padding: "10px 28px",
                fontSize: "18px",
                fontWeight: "bold",
                cursor: "pointer",
              }}
            >
              다시 시작
            </button>
          </div>
        )}
      </div>
    </div>
  );
}