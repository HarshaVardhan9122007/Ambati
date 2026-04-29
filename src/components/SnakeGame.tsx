import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Direction, Point } from '../types';
import { GRID_SIZE, INITIAL_SPEED, SPEED_INCREMENT, MIN_SPEED } from '../constants';
import confetti from 'canvas-confetti';

interface SnakeGameProps {
  onScoreChange: (score: number) => void;
}

const SnakeGame: React.FC<SnakeGameProps> = ({ onScoreChange }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [snake, setSnake] = useState<Point[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [direction, setDirection] = useState<Direction>('RIGHT');
  const [isGameOver, setIsGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [isPaused, setIsPaused] = useState(true);
  
  const moveRef = useRef<Direction>('RIGHT');
  const lastUpdateRef = useRef<number>(0);
  const speedRef = useRef<number>(INITIAL_SPEED);

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // Check if food on snake
      const onSnake = currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
      if (!onSnake) break;
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake([{ x: 10, y: 10 }]);
    setFood(generateFood([{ x: 10, y: 10 }]));
    setDirection('RIGHT');
    moveRef.current = 'RIGHT';
    setIsGameOver(false);
    setScore(0);
    onScoreChange(0);
    speedRef.current = INITIAL_SPEED;
    setIsPaused(false);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':
          if (direction !== 'DOWN') moveRef.current = 'UP';
          break;
        case 'ArrowDown':
          if (direction !== 'UP') moveRef.current = 'DOWN';
          break;
        case 'ArrowLeft':
          if (direction !== 'RIGHT') moveRef.current = 'LEFT';
          break;
        case 'ArrowRight':
          if (direction !== 'LEFT') moveRef.current = 'RIGHT';
          break;
        case ' ': // Space to pause/start
          if (isGameOver) resetGame();
          else setIsPaused(prev => !prev);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction, isGameOver]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      // Clear canvas
      ctx.fillStyle = '#0a0a0a';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw grid (subtle)
      ctx.strokeStyle = 'rgba(0, 255, 255, 0.05)';
      ctx.lineWidth = 0.5;
      for (let i = 0; i <= GRID_SIZE; i++) {
        const pos = (canvas.width / GRID_SIZE) * i;
        ctx.beginPath();
        ctx.moveTo(pos, 0);
        ctx.lineTo(pos, canvas.height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, pos);
        ctx.lineTo(canvas.width, pos);
        ctx.stroke();
      }

      const cellSize = canvas.width / GRID_SIZE;

      // Draw Food (Neon Pulse)
      const pulse = Math.sin(Date.now() / 200) * 2;
      ctx.fillStyle = '#ff00ff'; // Neon Magenta
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#ff00ff';
      ctx.beginPath();
      ctx.arc(
        food.x * cellSize + cellSize / 2,
        food.y * cellSize + cellSize / 2,
        (cellSize / 2.5) + pulse / 2,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.shadowBlur = 0;

      // Draw Snake
      snake.forEach((segment, index) => {
        // Gradient color from head to tail
        const hue = 180 + (index * 2); // Cyan to light blue
        ctx.fillStyle = `hsl(${hue}, 100%, 50%)`;
        ctx.shadowBlur = index === 0 ? 20 : 5;
        ctx.shadowColor = `hsl(${hue}, 100%, 50%)`;
        
        ctx.fillRect(
          segment.x * cellSize + 1,
          segment.y * cellSize + 1,
          cellSize - 2,
          cellSize - 2
        );
        ctx.shadowBlur = 0;
      });

      if (isGameOver) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 30px Inter';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 10);
        ctx.font = '16px Inter';
        ctx.fillText('Press SPACE to Restart', canvas.width / 2, canvas.height / 2 + 25);
      } else if (isPaused) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 30px Inter';
        ctx.textAlign = 'center';
        ctx.fillText('PAUSED', canvas.width / 2, canvas.height / 2 - 10);
        ctx.font = '16px Inter';
        ctx.fillText('Press SPACE to Play', canvas.width / 2, canvas.height / 2 + 25);
      }
    };

    let animationFrameId: number;
    const gameLoop = (timestamp: number) => {
      if (!lastUpdateRef.current) lastUpdateRef.current = timestamp;
      const deltaTime = timestamp - lastUpdateRef.current;

      if (!isPaused && !isGameOver && deltaTime > speedRef.current) {
        update();
        lastUpdateRef.current = timestamp;
      }

      draw();
      animationFrameId = requestAnimationFrame(gameLoop);
    };

    const update = () => {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        const newHead = { ...head };
        const currentMove = moveRef.current;
        setDirection(currentMove);

        if (currentMove === 'UP') newHead.y -= 1;
        if (currentMove === 'DOWN') newHead.y += 1;
        if (currentMove === 'LEFT') newHead.x -= 1;
        if (currentMove === 'RIGHT') newHead.x += 1;

        // Collision Check (Wall)
        if (
          newHead.x < 0 || 
          newHead.x >= GRID_SIZE || 
          newHead.y < 0 || 
          newHead.y >= GRID_SIZE
        ) {
          setIsGameOver(true);
          return prevSnake;
        }

        // Collision Check (Self)
        if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          setIsGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Eat Food Check
        if (newHead.x === food.x && newHead.y === food.y) {
          const newScore = score + 10;
          setScore(newScore);
          onScoreChange(newScore);
          setFood(generateFood(newSnake));
          speedRef.current = Math.max(MIN_SPEED, speedRef.current - SPEED_INCREMENT);
          
          if (newScore % 100 === 0) {
            confetti({
              particleCount: 100,
              spread: 70,
              origin: { y: 0.6 }
            });
          }
          
          return newSnake;
        }

        newSnake.pop();
        return newSnake;
      });
    };

    animationFrameId = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(animationFrameId);
  }, [food, isGameOver, isPaused, score, generateFood, onScoreChange]);

  return (
    <div className="relative group rounded-xl overflow-hidden border border-cyan-500/30 shadow-[0_0_30px_rgba(6,182,212,0.15)]">
      <canvas
        ref={canvasRef}
        width={400}
        height={400}
        className="block cursor-pointer bg-black"
        onClick={() => {
          if (isGameOver) resetGame();
          else setIsPaused(prev => !prev);
        }}
      />
      <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full border border-cyan-500/20">
        <span className="text-cyan-400 font-mono text-sm tracking-widest uppercase">Score: {score}</span>
      </div>
    </div>
  );
};

export default SnakeGame;
