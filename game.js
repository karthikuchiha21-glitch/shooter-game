const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Score
let score = 0;
let level = 1;
let waveKills = 0;

// Floating score animations
let floatingTexts = [];

// Particle explosions
let particles = [];

// Create explosion with orange/yellow colors (Naruto theme)
function createExplosion(x, y, size = 18) {
  for (let i = 0; i < size; i++) {
    particles.push({
      x,
      y,
      size: Math.random() * 4 + 2,
      dx: (Math.random() - 0.5) * 8,
      dy: (Math.random() - 0.5) * 8,
      opacity: 1,
      color: Math.random() > 0.5 ? 'orange' : 'yellow',
    });
  }
}

// Create floating +points
function createFloatingText(x, y, text) {
  floatingTexts.push({
    x,
    y,
    text,
    opacity: 1,
    dy: -1,
  });
}

// Draw Naruto character (more detailed)
function drawNaruto(x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  
  // Large Rasengan glow effect
  ctx.fillStyle = 'rgba(255, 215, 0, 0.2)';
  ctx.beginPath();
  ctx.arc(0, 0, 35, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.fillStyle = 'rgba(255, 165, 0, 0.15)';
  ctx.beginPath();
  ctx.arc(0, 0, 45, 0, Math.PI * 2);
  ctx.fill();
  
  // Head - skin tone
  ctx.fillStyle = '#ffd89b';
  ctx.beginPath();
  ctx.arc(-5, -12, 14, 0, Math.PI * 2);
  ctx.fill();
  
  // Blonde spiky hair effect
  ctx.fillStyle = '#ffdb58';
  for (let i = 0; i < 8; i++) {
    const angle = (Math.PI * 2 * i) / 8;
    const px = Math.cos(angle) * 18;
    const py = Math.sin(angle) * 18 - 12;
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  
  // Eyes - blue
  ctx.fillStyle = '#1e90ff';
  ctx.beginPath();
  ctx.arc(-10, -14, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -14, 3, 0, Math.PI * 2);
  ctx.fill();
  
  // Pupils
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.arc(-10, -14, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -14, 1.5, 0, Math.PI * 2);
  ctx.fill();
  
  // Whisker marks
  ctx.strokeStyle = '#ff6b35';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-16, -10);
  ctx.lineTo(-20, -8);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-16, -6);
  ctx.lineTo(-20, -4);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(6, -10);
  ctx.lineTo(10, -8);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(6, -6);
  ctx.lineTo(10, -4);
  ctx.stroke();
  
  // Orange jacket
  ctx.fillStyle = '#ff6b35';
  ctx.fillRect(-10, 2, 20, 22);
  
  // Jacket details
  ctx.strokeStyle = '#cc4400';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-10, 8);
  ctx.lineTo(10, 8);
  ctx.stroke();
  
  // Blue undershirt
  ctx.fillStyle = '#1e90ff';
  ctx.fillRect(-6, 12, 12, 10);
  
  // Arms
  ctx.fillStyle = '#ffd89b';
  ctx.fillRect(-12, 4, 4, 18);
  ctx.fillRect(8, 4, 4, 18);
  
  // Rasengan in hand (large and detailed)
  const rasenganX = 20;
  const rasenganY = 2;
  
  // Outer glow layers
  ctx.fillStyle = 'rgba(255, 255, 0, 0.4)';
  ctx.beginPath();
  ctx.arc(rasenganX, rasenganY, 15, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.fillStyle = 'rgba(255, 215, 0, 0.5)';
  ctx.beginPath();
  ctx.arc(rasenganX, rasenganY, 12, 0, Math.PI * 2);
  ctx.fill();
  
  // Main Rasengan sphere - gradient effect
  ctx.fillStyle = '#ffff00';
  ctx.beginPath();
  ctx.arc(rasenganX, rasenganY, 10, 0, Math.PI * 2);
  ctx.fill();
  
  // Spiral patterns on Rasengan
  ctx.strokeStyle = '#ff8c00';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(rasenganX, rasenganY, 7 - i * 1.5, 0, Math.PI);
    ctx.stroke();
  }
  
  // Bright highlight
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(rasenganX - 3, rasenganY - 3, 3, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.restore();
}

// Naruto player
let naruto = {
  x: canvas.width / 2,
  y: canvas.height - 70,
  width: 50,
  height: 50,
  speed: 7,
  angle: 0,
};

// Rasengan bullets array
let rasengan = [];

// Enemies array
let enemies = [];

// Keyboard input
let keys = {};
document.addEventListener("keydown", (e) => (keys[e.key] = true));
document.addEventListener("keyup", (e) => (keys[e.key] = false));

// Mouse position
let mouse = { x: 0, y: 0 };
document.addEventListener("mousemove", (e) => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = e.clientX - rect.left;
  mouse.y = e.clientY - rect.top;
});

// Shoot Rasengan on click
document.addEventListener("click", () => {
  const angle = Math.atan2(mouse.y - naruto.y, mouse.x - naruto.x);

  rasengan.push({
    x: naruto.x,
    y: naruto.y,
    size: 12,
    dx: Math.cos(angle) * 10,
    dy: Math.sin(angle) * 10,
    angle: angle,
  });
});

// Spawn enemies (various types)
let spawnRate = 900;
setInterval(() => {
  const enemyType = Math.random();
  
  if (enemyType < 0.5) {
    // Ninja enemies
    enemies.push({
      x: Math.random() * (canvas.width - 60),
      y: -60,
      width: 40,
      height: 40,
      dy: 2 + level * 0.5,
      type: 'ninja',
      health: 1,
    });
  } else if (enemyType < 0.8) {
    // Stronger enemies
    enemies.push({
      x: Math.random() * (canvas.width - 60),
      y: -60,
      width: 50,
      height: 50,
      dy: 1.5 + level * 0.3,
      type: 'akatsuki',
      health: 3,
    });
  } else {
    // Boss enemies
    enemies.push({
      x: Math.random() * (canvas.width - 80),
      y: -80,
      width: 60,
      height: 60,
      dy: 1 + level * 0.2,
      type: 'boss',
      health: 5,
    });
  }
}, Math.max(500, spawnRate - level * 50));

// Update Naruto movement + angle
function updateNaruto() {
  if (keys["a"] || keys["ArrowLeft"]) naruto.x -= naruto.speed;
  if (keys["d"] || keys["ArrowRight"]) naruto.x += naruto.speed;

  naruto.x = Math.max(0, Math.min(canvas.width - naruto.width, naruto.x));

  naruto.angle = Math.atan2(mouse.y - naruto.y, mouse.x - naruto.x);
}

// Update Rasengan
function updateRasengan() {
  rasengan.forEach((r, i) => {
    r.x += r.dx;
    r.y += r.dy;

    if (
      r.x < 0 ||
      r.x > canvas.width ||
      r.y < 0 ||
      r.y > canvas.height
    ) {
      rasengan.splice(i, 1);
    }
  });
}

// Update enemies
function updateEnemies() {
  enemies.forEach((enemy, i) => {
    enemy.y += enemy.dy;

    // Check collision with Naruto → Game Over
    if (
      enemy.x < naruto.x + naruto.width &&
      enemy.x + enemy.width > naruto.x &&
      enemy.y < naruto.y + naruto.height &&
      enemy.y + enemy.height > naruto.y
    ) {
      alert("GAME OVER!\nScore: " + score + "\nLevel: " + level);
      location.reload();
    }

    // Remove if off-screen
    if (enemy.y > canvas.height + 100) enemies.splice(i, 1);
  });
}

// Rasengan hits enemy
function handleRasenganHits() {
  enemies.forEach((enemy, ei) => {
    rasengan.forEach((r, ri) => {
      if (
        r.x > enemy.x &&
        r.x < enemy.x + enemy.width &&
        r.y > enemy.y &&
        r.y < enemy.y + enemy.height
      ) {
        enemy.health--;

        // Explosion
        createExplosion(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2);

        if (enemy.health <= 0) {
          let points = enemy.type === 'ninja' ? 10 : enemy.type === 'akatsuki' ? 25 : 50;
          createFloatingText(enemy.x + 20, enemy.y, '+' + points);
          score += points;
          waveKills++;

          // Level up every 15 enemies
          if (waveKills % 15 === 0) {
            level++;
            createFloatingText(canvas.width / 2, 50, 'LEVEL ' + level + '!');
          }

          enemies.splice(ei, 1);
        }

        rasengan.splice(ri, 1);
      }
    });
  });
}

// Update particles (explosion)
function updateParticles() {
  particles.forEach((p, i) => {
    p.x += p.dx;
    p.y += p.dy;
    p.dy += 0.1; // gravity
    p.opacity -= 0.03;

    if (p.opacity <= 0) particles.splice(i, 1);
  });
}

// Draw particles
function drawParticles() {
  particles.forEach((p) => {
    ctx.fillStyle = `rgba(255, 165, 0, ${p.opacity})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  });
}

// Update floating score text
function updateFloatingTexts() {
  floatingTexts.forEach((ft, i) => {
    ft.y += ft.dy;
    ft.opacity -= 0.02;

    if (ft.opacity <= 0) floatingTexts.splice(i, 1);
  });
}

// Draw floating text
function drawFloatingTexts() {
  floatingTexts.forEach((ft) => {
    ctx.font = "bold 20px Arial";
    ctx.fillStyle = `rgba(255, 215, 0, ${ft.opacity})`;
    ctx.strokeStyle = `rgba(255, 107, 53, ${ft.opacity})`;
    ctx.lineWidth = 2;
    ctx.strokeText(ft.text, ft.x, ft.y);
    ctx.fillText(ft.text, ft.x, ft.y);
  });
}

// Draw Rasengan bullets (more detailed spinning effect)
function drawRasengan() {
  rasengan.forEach((r, idx) => {
    ctx.save();
    ctx.translate(r.x, r.y);
    ctx.rotate(r.angle + idx * 0.5);
    
    // Outer spiral glow
    ctx.fillStyle = 'rgba(255, 255, 0, 0.3)';
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = 'rgba(255, 215, 0, 0.4)';
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    
    // Main sphere
    ctx.fillStyle = '#ffff00';
    ctx.beginPath();
    ctx.arc(0, 0, 12, 0, Math.PI * 2);
    ctx.fill();
    
    // Spinning spiral effect
    ctx.strokeStyle = '#ff8c00';
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.8;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.arc(0, 0, 9 - i * 1.5, 0, Math.PI);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    
    // Inner core
    ctx.fillStyle = '#ffff99';
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    
    // Bright highlight
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-4, -4, 3, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.restore();
  });
}

// Draw enemies (more detailed designs)
function drawEnemies() {
  enemies.forEach((enemy) => {
    if (enemy.type === 'ninja') {
      // Ninja character - black outfit with details
      ctx.save();
      
      // Dark shadow body
      ctx.fillStyle = '#1a1a1a';
      ctx.fillRect(enemy.x + 2, enemy.y + 2, enemy.width - 4, enemy.height - 4);
      
      // Main body - dark gray
      ctx.fillStyle = '#2d2d2d';
      ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height);
      
      // Head circle
      ctx.fillStyle = '#8b7355';
      ctx.beginPath();
      ctx.arc(enemy.x + enemy.width / 2, enemy.y + 8, 6, 0, Math.PI * 2);
      ctx.fill();
      
      // Eyes - red (hostile)
      ctx.fillStyle = '#ff0000';
      ctx.beginPath();
      ctx.arc(enemy.x + enemy.width / 2 - 3, enemy.y + 6, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(enemy.x + enemy.width / 2 + 3, enemy.y + 6, 1.5, 0, Math.PI * 2);
      ctx.fill();
      
      // Kunai dagger details (orange accent)
      ctx.fillStyle = '#ff6b35';
      ctx.fillRect(enemy.x + 8, enemy.y + 15, 3, 12);
      ctx.fillRect(enemy.x + enemy.width - 11, enemy.y + 15, 3, 12);
      
      ctx.restore();
    } else if (enemy.type === 'akatsuki') {
      // Akatsuki member - dark red with cloud symbols
      ctx.save();
      
      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fillRect(enemy.x + 2, enemy.y + 2, enemy.width - 4, enemy.height - 4);
      
      // Main body - dark red circular
      ctx.fillStyle = '#8b0000';
      ctx.beginPath();
      ctx.arc(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, enemy.width / 2, 0, Math.PI * 2);
      ctx.fill();
      
      // Outline
      ctx.strokeStyle = '#ff0000';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      
      // Red inner aura
      ctx.strokeStyle = 'rgba(255, 0, 0, 0.5)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, enemy.width / 2 - 2, 0, Math.PI * 2);
      ctx.stroke();
      
      // Rinnegan eyes - yellow/purple
      ctx.fillStyle = '#ffff00';
      ctx.beginPath();
      ctx.arc(enemy.x + 10, enemy.y + enemy.height / 2 - 3, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(enemy.x + enemy.width - 10, enemy.y + enemy.height / 2 - 3, 3.5, 0, Math.PI * 2);
      ctx.fill();
      
      // Purple pupils
      ctx.fillStyle = '#9932cc';
      ctx.beginPath();
      ctx.arc(enemy.x + 10, enemy.y + enemy.height / 2 - 3, 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(enemy.x + enemy.width - 10, enemy.y + enemy.height / 2 - 3, 1.5, 0, Math.PI * 2);
      ctx.fill();
      
      // Cloud pattern (Akatsuki symbol)
      ctx.fillStyle = '#000';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(enemy.x + 8 + i * 8, enemy.y + enemy.height / 2 + 5, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      
      ctx.restore();
    } else {
      // Boss - large menacing figure
      ctx.save();
      
      // Large shadow
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(enemy.x + 3, enemy.y + 3, enemy.width - 6, enemy.height - 6);
      
      // Main body - very dark red
      ctx.fillStyle = '#4a0000';
      ctx.beginPath();
      ctx.arc(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, enemy.width / 2, 0, Math.PI * 2);
      ctx.fill();
      
      // Thick outline
      ctx.strokeStyle = '#ff3333';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, enemy.width / 2, 0, Math.PI * 2);
      ctx.stroke();
      
      // Evil aura effect
      ctx.strokeStyle = 'rgba(255, 51, 51, 0.4)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, enemy.width / 2 + 3, 0, Math.PI * 2);
      ctx.stroke();
      
      // Glowing eyes - bright yellow/red
      ctx.fillStyle = '#ffff00';
      ctx.beginPath();
      ctx.arc(enemy.x + 12, enemy.y + 12, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(enemy.x + enemy.width - 12, enemy.y + 12, 5, 0, Math.PI * 2);
      ctx.fill();
      
      // Red slit pupils
      ctx.fillStyle = '#ff0000';
      ctx.fillRect(enemy.x + 8, enemy.y + 10, 8, 4);
      ctx.fillRect(enemy.x + enemy.width - 16, enemy.y + 10, 8, 4);
      
      // Scary mouth
      ctx.strokeStyle = '#ff0000';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2 + 5, 5, 0, Math.PI);
      ctx.stroke();
      
      // Horns or spikes
      ctx.fillStyle = '#ff3333';
      ctx.beginPath();
      ctx.moveTo(enemy.x + 5, enemy.y);
      ctx.lineTo(enemy.x, enemy.y - 8);
      ctx.lineTo(enemy.x + 10, enemy.y + 5);
      ctx.fill();
      
      ctx.beginPath();
      ctx.moveTo(enemy.x + enemy.width - 5, enemy.y);
      ctx.lineTo(enemy.x + enemy.width, enemy.y - 8);
      ctx.lineTo(enemy.x + enemy.width - 10, enemy.y + 5);
      ctx.fill();
      
      ctx.restore();
    }
    
    // Health bar - improved styling
    if (enemy.health > 1) {
      const healthbarWidth = enemy.width;
      const healthbarX = enemy.x;
      const healthbarY = enemy.y - 12;
      
      // Background
      ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
      ctx.fillRect(healthbarX - 1, healthbarY - 1, healthbarWidth + 2, 6);
      
      // Border
      ctx.strokeStyle = '#ff3333';
      ctx.lineWidth = 1;
      ctx.strokeRect(healthbarX - 1, healthbarY - 1, healthbarWidth + 2, 6);
      
      // Health
      const maxHealth = enemy.type === 'akatsuki' ? 3 : 5;
      const healthPercent = enemy.health / maxHealth;
      const healthColor = healthPercent > 0.5 ? '#00ff00' : healthPercent > 0.25 ? '#ffff00' : '#ff0000';
      
      ctx.fillStyle = healthColor;
      ctx.fillRect(healthbarX, healthbarY, healthbarWidth * healthPercent, 4);
    }
  });
}

// Draw score and level (UI)
function drawUI() {
  ctx.font = "bold 28px Arial";
  ctx.fillStyle = '#ffd700';
  ctx.strokeStyle = '#ff6b35';
  ctx.lineWidth = 2;
  ctx.strokeText("Score: " + score, 20, 35);
  ctx.fillText("Score: " + score, 20, 35);
  
  ctx.font = "bold 24px Arial";
  ctx.strokeText("Level: " + level, 20, 70);
  ctx.fillText("Level: " + level, 20, 70);
  
  ctx.font = "16px Arial";
  ctx.fillStyle = '#ff6b35';
  ctx.fillText("Enemies Defeated: " + waveKills, canvas.width - 200, 35);
}

// Main loop
function gameLoop() {
  // Background gradient
  const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, '#0f3460');
  gradient.addColorStop(1, '#1a1a2e');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  updateNaruto();
  updateRasengan();
  updateEnemies();
  handleRasenganHits();

  updateParticles();
  updateFloatingTexts();

  drawRasengan();
  drawEnemies();
  drawParticles();
  drawFloatingTexts();
  
  drawNaruto(naruto.x + naruto.width / 2, naruto.y + naruto.height / 2, naruto.angle);
  
  drawUI();

  requestAnimationFrame(gameLoop);
}

gameLoop();
