import Phaser from "phaser";
import { Projectile } from "../entities/Projectile";
import { Ship } from "../entities/Ship";
import {
  VisualColors,
  VisualFonts,
  VisualHex,
} from "../game/theme/VisualTheme";
import { NavalCameraSystem } from "../game/systems/NavalCameraSystem";
import {
  NavalImpactSystem,
  type NavalShotOutcome,
  type NavalTargetZone,
} from "../game/systems/NavalImpactSystem";
import {
  NavalScoreSystem,
} from "../game/systems/NavalScoreSystem";
import { NavalMissionSystem } from "../game/systems/NavalMissionSystem";
import { LevelManager } from "../game/systems/LevelManager";
import { ProgressSystem } from "../game/systems/ProgressSystem";
import { ParticleEffectSystem } from "../game/systems/ParticleEffectSystem";
import { CommonEffectSystem } from "../game/systems/CommonEffectSystem";
import { SoundSystem } from "../game/systems/SoundSystem";
import { FeedbackPanel } from "../game/ui/FeedbackPanel";
import { TacticalButton } from "../game/ui/TacticalButton";
import { SoundToggleButton } from "../game/ui/SoundToggleButton";
import { FullscreenButton } from "../game/ui/FullscreenButton";
import { PredictionSystem, type PredictionSnapshot } from "../game/systems/PredictionSystem";
import { ProjectileFlightSystem } from "../game/systems/ProjectileFlightSystem";
import { TrajectoryRenderSystem } from "../game/systems/TrajectoryRenderSystem";
import { DifficultySelector } from "../game/ui/DifficultySelector";
import { LevelSelectPanel } from "../game/ui/LevelSelectPanel";
import { LevelSummaryPanel } from "../game/ui/LevelSummaryPanel";
import type { DifficultyConfig } from "../game/types/Difficulty";
import { NAVAL_LEVELS } from "../game/data/navalLevels";
import {
  type ProjectileConfig,
  type ProjectileState,
} from "../physics/ProjectilePhysics";
import { MissionManager } from "../systems/MissionManager";
import { TutorialSystem } from "../systems/TutorialSystem";
import { ControlPanel, type ControlPanelValues } from "../ui/ControlPanel";
import { HUD } from "../ui/HUD";
import { ChallengeGenerator } from "../game/systems/ChallengeGenerator";
import { LabToolsPanel } from "../game/ui/LabToolsPanel";
import { MeasurementTool } from "../game/ui/MeasurementTool";
import { VectorOverlay } from "../game/ui/VectorOverlay";

const WORLD_SCALE = 4.65;
const PLAYER_SHIP_X = 377;
const WORLD_ORIGIN_X = PLAYER_SHIP_X + 50; // Exactamente el pivote del cañón
const SEA_LEVEL_Y = 540;
const PLAYER_SHIP_Y = SEA_LEVEL_Y - 11;
const ENEMY_SHIP_SCALE = 0.95;
const ENEMY_SHIP_Y = SEA_LEVEL_Y - 11;
const DEFAULT_TARGET_X = 134; // world meters, used in free mode
const TARGET_RADIUS = 2.5;

type GameMode = "selecting" | "free" | "level";

export class NavalBattleScene extends Phaser.Scene {
  // ── Core systems ─────────────────────────────────────────────────────────
  private readonly predictionSystem = new PredictionSystem();
  private readonly flightSystem = new ProjectileFlightSystem();
  private readonly impactSystem = new NavalImpactSystem();
  private readonly scoreSystem = new NavalScoreSystem();
  private readonly missionSystem = new NavalMissionSystem();
  private readonly levelManager = new LevelManager();
  private readonly progressSystem = new ProgressSystem();

  // ── Scene objects ─────────────────────────────────────────────────────────
  private prediction!: PredictionSnapshot;
  private worldRoot!: Phaser.GameObjects.Container;
  private projectile!: Projectile;
  private playerShip!: Ship;
  private enemyShip!: Ship;
  private targetMarker!: Phaser.GameObjects.Container;
  private trajectoryRenderer!: TrajectoryRenderSystem;
  private waveLayer!: Phaser.GameObjects.Graphics;
  private hud!: HUD;
  private controls!: ControlPanel;
  private feedbackPanel!: FeedbackPanel;
  private cameraSystem!: NavalCameraSystem;
  private effects!: ParticleEffectSystem;
  private commonEffects!: CommonEffectSystem;
  private guidanceText!: Phaser.GameObjects.Text;
  private measurementTool!: MeasurementTool;
  private vectorOverlay!: VectorOverlay;
  private originLabel!: Phaser.GameObjects.Text;

  // ── Elementos redimensionables ────────────────────────────────────────────
  private sceneArea!: Phaser.GameObjects.Graphics;
  private ruler!: Phaser.GameObjects.Graphics;
  private headerBg!: Phaser.GameObjects.Rectangle;
  private headerLine!: Phaser.GameObjects.Rectangle;
  private titleText!: Phaser.GameObjects.Text;
  private labTools!: LabToolsPanel;

  // ── Level HUD elements ────────────────────────────────────────────────────
  private levelBadgeText!: Phaser.GameObjects.Text;
  private attemptsText!: Phaser.GameObjects.Text;
  private trailToggleBtn!: TacticalButton;
  private helpBtn!: TacticalButton;
  private soundBtn!: SoundToggleButton;
  private fullscreenBtn!: FullscreenButton;

  // ── Selection overlays ────────────────────────────────────────────────────
  private difficultySelector!: DifficultySelector;
  private levelSelectPanel!: LevelSelectPanel;
  private levelSummaryPanel!: LevelSummaryPanel;

  // ── State ─────────────────────────────────────────────────────────────────
  private currentState!: ProjectileState;
  private actualPoints: ProjectileState[] = [];
  private waveTime = 0;
  private targetTime = 0;
  private previewTime = 0;
  private awaitingReset = false;
  private gameMode: GameMode = "selecting";
  private baseTargetX = DEFAULT_TARGET_X;
  private currentDifficulty: DifficultyConfig | null = null;
  private slowMotionFactor = 1.0;
  private allRecordedPoints: ProjectileState[] = [];
  private isPaused = false;

  public constructor() {
    super("NavalBattleScene");
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Lifecycle
  // ─────────────────────────────────────────────────────────────────────────

  public create(): void {
    this.cameras.main.setBackgroundColor(VisualColors.background);
    this.worldRoot = this.add.container(0, 0).setDepth(0);
    this.drawEnvironment();
    this.createHeader();
    this.trajectoryRenderer = new TrajectoryRenderSystem(
      this,
      (x) => this.toScreenX(x),
      (y) => this.toScreenY(y),
      this.worldRoot,
    );

    this.playerShip = new Ship(
      this, 
      PLAYER_SHIP_X, 
      PLAYER_SHIP_Y, 
      VisualColors.deepBlue, 
      false, 
      (angleDeg) => {
        this.controls?.setAngleValue(angleDeg);
        this.configurePhysics(this.controls?.values);
      }
    );
    this.enemyShip = new Ship(
      this,
      this.toScreenX(DEFAULT_TARGET_X),
      ENEMY_SHIP_Y,
      VisualColors.danger,
      true,
    ).setScale(ENEMY_SHIP_SCALE);
    this.createTargetMarker();
    this.projectile = new Projectile(this, 0, 0);
    this.worldRoot.add([
      this.playerShip,
      this.enemyShip,
      this.targetMarker,
      this.projectile,
    ]);

    this.vectorOverlay = new VectorOverlay(this);
    
    this.measurementTool = new MeasurementTool(this, 150, 150, (px, py) => {
      let closest = null;
      let minDist = Infinity;
      const check = (p: ProjectileState) => {
        const sx = this.toScreenX(p.x);
        const sy = this.toScreenY(p.y);
        const d = Phaser.Math.Distance.Between(px, py, sx, sy);
        if (d < minDist) {
          minDist = d;
          closest = { 
            screenX: sx, 
            screenY: sy, 
            time: p.time, 
            distance: p.x - (PLAYER_SHIP_X - WORLD_ORIGIN_X) / WORLD_SCALE, 
            height: p.y - (PLAYER_SHIP_Y - SEA_LEVEL_Y) / WORLD_SCALE 
          };
        }
      };
      this.allRecordedPoints.forEach(check);
      this.actualPoints.forEach(check);
      return closest;
    });
    this.measurementTool.setVisible(false);

    this.labTools = new LabToolsPanel(this, 10, 50, {
      onToggleVectors: (e) => this.vectorOverlay.setEnabled(e),
      onToggleMeasurement: (e) => this.measurementTool.setVisible(e),
      onToggleSlowMotion: (e) => { this.slowMotionFactor = e ? 0.2 : 1.0; },
      onTogglePause: (paused) => { this.isPaused = paused; },
      onClearTrails: () => {
        this.trajectoryRenderer.clearHistory();
        this.actualPoints = [];
        this.allRecordedPoints = [];
      }
    });

    this.cameraSystem = new NavalCameraSystem(this, this.worldRoot, {
      x: 280,
      y: 110,
      width: 748,
      height: 594,
      radius: 18,
    });
    this.effects = new ParticleEffectSystem(this, this.worldRoot);
    this.commonEffects = new CommonEffectSystem(this, this.worldRoot);
    this.feedbackPanel = new FeedbackPanel(this, 654, 190);
    this.guidanceText = this.add
      .text(654, 121, "", {
        color: VisualHex.deepBlue,
        fontFamily: VisualFonts.body,
        fontSize: "12px",
        align: "center",
        wordWrap: { width: 650 },
      })
      .setOrigin(0.5, 0)
      .setDepth(20);
    this.hud = new HUD(this);
    this.controls = new ControlPanel(
      this,
      140,
      407,
      [
        { id: "earth", name: "Tierra", value: 9.81, color: VisualColors.deepBlue },
        { id: "moon", name: "Luna", value: 1.62, color: VisualColors.muted },
        { id: "mars", name: "Marte", value: 3.71, color: VisualColors.orange },
        { id: "jupiter", name: "Júpiter", value: 24.79, color: VisualColors.yellow },
      ],
      {
        onChange: (values) => this.configurePhysics(values),
        onLaunch: () => this.launchProjectile(),
        onReset: () => this.prepareNextShot(),
      },
    );

    this.configurePhysics(this.controls.values);
    this.hud.updateScore(this.scoreSystem.snapshot);
    this.cameras.main.fadeIn(260, 247, 250, 252);

    // Overlays (built last so they sit on top of everything)
    this.buildOverlays();

    // Start in selecting mode — hide DOM controls so they don't bleed through
    this.controls.setDomVisible(false);
    this.difficultySelector.show();

    // Resize handling
    this.scale.on('resize', this.handleResize, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off('resize', this.handleResize, this);
    });
    this.handleResize(this.scale.gameSize);
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    const w = gameSize.width;

    this.headerBg.setSize(w, 94);
    this.headerLine.setSize(w, 1);
    this.headerBg.setPosition(w / 2, 47);
    this.headerLine.setPosition(w / 2, 93);
    
    // Reposition UI
    this.controls.setPosition(140, 407); // Left anchored
    this.hud.setPosition(w - 140, 407); // Right anchored
    this.feedbackPanel.setPosition(w / 2, 190);
    this.guidanceText.setPosition(w / 2, 121);
    this.titleText.setPosition(280, 20);
    this.levelBadgeText.setPosition(281, 61);
    this.attemptsText.setPosition(w / 2, 61);
    
    // Header Right aligned buttons
    this.trailToggleBtn.setPosition(w - 380, 47);
    this.helpBtn.setPosition(w - 295, 47);
    this.fullscreenBtn.setPosition(w - 195, 47);
    this.soundBtn.setPosition(w - 65, 47);

    // Environment and camera area
    const cw = w - 532; // Middle area (w - leftPanel - rightPanel)
    const cx = 280; // Left panel ends at 280 roughly

    // Place labTools inside the simulation area (top-left)
    this.labTools.setPosition(cx + 10, 120);

    this.sceneArea.clear();
    this.sceneArea.fillStyle(VisualColors.shadow, 0.08);
    this.sceneArea.fillRoundedRect(cx, 114, cw, 594, 18);
    this.sceneArea.fillStyle(VisualColors.sky, 1);
    this.sceneArea.lineStyle(1, VisualColors.panelLight, 1);
    this.sceneArea.fillRoundedRect(cx, 110, cw, 594, 18);
    this.sceneArea.strokeRoundedRect(cx, 110, cw, 594, 18);

    const skyBands = [0xeaf8ff, 0xe3f5ff, 0xdcf2ff, 0xd4efff, 0xcdeaff, 0xc6e7fb];
    skyBands.forEach((color, index) => {
      this.sceneArea.fillStyle(color, 1);
      this.sceneArea.fillRect(-1000, 111 + index * 41, 4000, 42);
    });

    this.sceneArea.fillStyle(VisualColors.white, 0.86);
    this.sceneArea.fillEllipse(cx + 158, 205, 96, 34);
    this.sceneArea.fillEllipse(cx + 213, 198, 118, 45);
    this.sceneArea.fillEllipse(cx + 273, 210, 82, 30);
    this.sceneArea.fillStyle(0xfde68a, 0.95);
    this.sceneArea.fillCircle(cx + cw - 150, 208, 34);

    this.sceneArea.fillStyle(0xa7d8c5, 1);
    this.sceneArea.fillTriangle(cx + 370, SEA_LEVEL_Y, cx + 464, 500, cx + 558, SEA_LEVEL_Y);
    this.sceneArea.fillStyle(0x7cc4b0, 1);
    this.sceneArea.fillTriangle(cx + 470, SEA_LEVEL_Y, cx + 562, 522, cx + 654, SEA_LEVEL_Y);
    this.sceneArea.fillStyle(VisualColors.sea, 1);
    this.sceneArea.fillRect(-1000, SEA_LEVEL_Y, 4000, 93);

    this.ruler.clear();
    this.ruler.lineStyle(1, VisualColors.muted, 0.35);
    this.ruler.lineBetween(-1000, 585, 3000, 585);
    for (let x = -1000; x <= 3000; x += 99) {
      this.ruler.lineBetween(x, 581, x, 589);
    }

    if (this.cameraSystem) {
      this.cameraSystem.resize({
        x: cx,
        y: 110,
        width: cw,
        height: 594,
        radius: 18,
      });
    }
  }

  public update(_time: number, deltaMilliseconds: number): void {
    const envDelta = Math.min(deltaMilliseconds / 1000, 0.033);
    const simDelta = this.isPaused ? 0 : envDelta * this.slowMotionFactor;

    this.waveTime += envDelta;
    this.drawWaves();
    this.updateMovingTarget(simDelta);

    if (!this.flightSystem.isFlying) {
      if (this.controls?.values.targetMoving && !this.awaitingReset) {
        this.previewTime += simDelta;
        if (this.previewTime >= 0.12) {
          this.previewTime = 0;
          this.refreshPrediction(this.controls.values);
        }
      }
      return;
    }

    const previousState = this.currentState;
    this.currentState = this.flightSystem.update(simDelta);
    if (simDelta > 0) {
      this.actualPoints.push(this.currentState);
      this.trajectoryRenderer.renderActual(this.actualPoints);
    }

    const projectileX = this.toScreenX(this.currentState.x);
    const projectileY = this.toScreenY(this.currentState.y);
    this.projectile
      .setPosition(projectileX, projectileY)
      .setVelocity(this.currentState.vx, this.currentState.vy);

    this.vectorOverlay.drawVectors(
      projectileX,
      projectileY,
      this.currentState.vx,
      this.currentState.vy,
      2.5
    );

    const targetX = this.getTargetCenterX();
    const approach = 1 - Math.min(1, Math.abs(targetX - this.currentState.x) / 55);
    this.cameraSystem.follow(projectileX, projectileY, approach);
    this.updateHud(this.currentState);

    const outcome = this.impactSystem.evaluate(
      previousState,
      this.currentState,
      this.getTargetZone(),
    );
    if (outcome) this.resolveShot(outcome);
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Mode management
  // ─────────────────────────────────────────────────────────────────────────

  private buildOverlays(): void {
    this.difficultySelector = new DifficultySelector(this, {
      onDifficulty: (cfg) => {
        this.progressSystem.setLastDifficulty(cfg.id);
        this.currentDifficulty = cfg;
        this.levelSelectPanel.show(
          cfg,
          NAVAL_LEVELS,
          (id) => this.progressSystem.getLevelProgress(cfg.id, id),
          (id) => this.progressSystem.isLevelUnlocked(cfg.id, id),
        );
      },
      onFreeMode: () => this.difficultySelector.hide(() => this.activateFreeMode()),
      onBack: () => {
        const manager = new MissionManager(this);
        manager.returnToSelection();
      },
    });

    this.levelSelectPanel = new LevelSelectPanel(this, {
      onLevel: (level, difficulty) => {
        this.activateLevelMode(level, difficulty);
      },
      onBack: () => {
        this.difficultySelector.show();
      },
    });

    this.levelSummaryPanel = new LevelSummaryPanel(this, {
      onNextLevel: () => {
        const next = this.levelManager.getNextLevel();
        if (next && this.currentDifficulty) {
          this.activateLevelMode(next, this.currentDifficulty);
        } else {
          this.showLevelSelect();
        }
      },
      onRetry: () => {
        const level = this.levelManager.level;
        const diff = this.levelManager.difficulty;
        if (level && diff) this.activateLevelMode(level, diff);
      },
      onBackToLevels: () => this.showLevelSelect(),
    });
  }

  private activateFreeMode(): void {
    this.gameMode = "free";
    this.currentDifficulty = null;
    this.controls.setDomVisible(true);
    this.labTools.setVisible(true);
    this.controls.applyFreeMode();
    this.controls.unlockGravity();
    this.setTargetPosition(DEFAULT_TARGET_X);
    this.resetShotState();
    this.updateLevelHUD();
    this.configurePhysics(this.controls.values);
  }

  private activateLevelMode(level: import("../game/types/NavalLevel").NavalLevel, difficulty: DifficultyConfig): void {
    this.gameMode = "level";
    this.currentDifficulty = difficulty;
    this.controls.setDomVisible(true);
    this.labTools.setVisible(false);
    this.levelManager.setLevel(level, difficulty);
    this.missionSystem.configure(level, difficulty);

    // Configure controls for this level
    this.controls.lockGravityTo(level.gravity.id, level.gravity.name, level.gravity.value);
    this.controls.setLevelDefaults(level.suggestedVelocity, level.suggestedAngle, level.suggestedVRel);
    this.controls.applyDifficultyMode(difficulty.mode, !difficulty.allowModeChange);
    this.controls.setTargetMovingVisible(false); // controlled by level, not player
    this.controls.forceTargetMoving(level.movingTarget);

    // Position enemy ship with difficulty-based randomness
    const generator = new ChallengeGenerator();
    const randomizedTargetX = generator.randomizeValue(level.targetX, difficulty.id, 0.20);
    this.setTargetPosition(randomizedTargetX);
    this.resetShotState();
    this.updateLevelHUD();

    // Set guidance text to objective
    if (this.guidanceText) {
      this.guidanceText
        .setText(level.objectiveText)
        .setColor(VisualHex.deepBlue);
    }

    this.configurePhysics(this.controls.values);
  }

  private showLevelSelect(): void {
    this.controls.setDomVisible(false);
    if (!this.currentDifficulty) {
      this.difficultySelector.show();
      return;
    }
    this.levelSelectPanel.show(
      this.currentDifficulty,
      NAVAL_LEVELS,
      (id) => this.progressSystem.getLevelProgress(this.currentDifficulty!.id, id),
      (id) => this.progressSystem.isLevelUnlocked(this.currentDifficulty!.id, id),
    );
  }

  private setTargetPosition(worldX: number): void {
    this.baseTargetX = worldX;
    this.targetTime = 0;
    const screenX = this.toScreenX(worldX);
    this.enemyShip.x = screenX;
    this.targetMarker?.setX(screenX);
  }

  private resetShotState(): void {
    this.awaitingReset = false;
    this.actualPoints = [];
    this.flightSystem.stop?.();
    this.projectile?.deactivate();
    this.trajectoryRenderer?.clearHistory();
    this.trajectoryRenderer?.setFlightEmphasis(false);
    this.feedbackPanel?.hide();
    this.cameraSystem?.reset?.();
    this.scoreSystem.prepare();
    this.controls.setPrepared();
    this.hud?.updateScore(this.scoreSystem.snapshot);
  }

  private updateLevelHUD(): void {
    if (!this.levelBadgeText || !this.attemptsText) return;
    if (this.gameMode === "level") {
      const level = this.levelManager.level;
      const diff = this.levelManager.difficulty;
      if (!level || !diff) return;
      this.levelBadgeText
        .setText(`Nivel ${level.id} — ${level.name} · ${diff.name}`)
        .setVisible(true);
      const snap = this.missionSystem.snapshot;
      this.attemptsText
        .setText(`Intentos: ${snap.attemptsUsed} / ${snap.maxAttempts}`)
        .setVisible(true);
    } else if (this.gameMode === "free") {
      this.levelBadgeText.setText("Práctica libre").setVisible(true);
      this.attemptsText.setText("").setVisible(false);
    } else {
      this.levelBadgeText.setVisible(false);
      this.attemptsText.setVisible(false);
    }
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Physics / prediction
  // ─────────────────────────────────────────────────────────────────────────

  private configurePhysics(values: ControlPanelValues): void {
    if (this.flightSystem.isFlying || this.awaitingReset) return;
    this.refreshPrediction(values);
    this.feedbackPanel?.hide();
    this.scoreSystem.prepare();
    this.hud?.updateScore(this.scoreSystem.snapshot);
    this.controls?.setPrepared();
  }

  private refreshPrediction(values: ControlPanelValues): void {
    this.playerShip.setCannonAngle(values.angle);
    const muzzle = this.playerShip.getCannonMuzzlePosition();
    if (this.originLabel) {
      this.originLabel.setPosition(muzzle.x, muzzle.y + 16);
    }
    const config: ProjectileConfig = {
      x0: this.toWorldX(muzzle.x),
      y0: this.toWorldY(muzzle.y),
      v0: values.velocity,
      thetaDeg: values.angle,
      vRel: values.vRel,
      gravity: values.gravity,
    };
    this.currentState = this.flightSystem.configure(config);
    this.prediction = this.predictionSystem.calculate(config, this.getTargetCenterX());
    this.projectile?.deactivate();
    this.actualPoints = [];
    this.trajectoryRenderer?.clearActual();
    this.trajectoryRenderer?.renderPrediction(this.prediction, values.mode);
    this.targetMarker?.setVisible(values.mode === "help");
    this.updateGuidance(values);
    this.updateHud(this.currentState);
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Launch / resolve
  // ─────────────────────────────────────────────────────────────────────────

  private launchProjectile(): void {
    if (this.flightSystem.isFlying || this.awaitingReset) return;
    // In level mode, refuse if mission is already finished
    if (this.gameMode === "level" && this.missionSystem.isFinished) return;

    this.refreshPrediction(this.controls.values);
    this.scoreSystem.startAttempt();
    this.currentState = this.flightSystem.launch();
    this.actualPoints = [this.currentState];
    this.trajectoryRenderer.clearActual();
    this.trajectoryRenderer.setFlightEmphasis(true);
    this.feedbackPanel.hide();
    this.controls.setFlightState(true);

    const muzzle = this.playerShip.getCannonMuzzlePosition();
    this.playerShip.fire();
    this.effects.muzzleFlash(muzzle.x, muzzle.y, this.controls.values.angle);
    SoundSystem.shared.play("launch");
    this.projectile.launchAt(
      this.toScreenX(this.currentState.x),
      this.toScreenY(this.currentState.y),
    );
    this.projectile.setVelocity(this.currentState.vx, this.currentState.vy);
    this.cameraSystem.start(
      this.toScreenX(this.currentState.x),
      this.toScreenY(this.currentState.y),
    );
    this.hud.updateScore(this.scoreSystem.snapshot);
  }

  private resolveShot(outcome: NavalShotOutcome): void {
    this.flightSystem.stop();
    this.currentState = outcome.state;
    const lastTrailPoint = this.actualPoints[this.actualPoints.length - 1];
    if (
      lastTrailPoint
      && Math.hypot(
        lastTrailPoint.x - this.currentState.x,
        lastTrailPoint.y - this.currentState.y,
      ) < 0.01
    ) {
      this.actualPoints[this.actualPoints.length - 1] = this.currentState;
    } else {
      this.actualPoints.push(this.currentState);
    }
    this.allRecordedPoints.push(...this.actualPoints);
    this.trajectoryRenderer.completeTrail(this.actualPoints);
    const impactError = outcome.error;
    const absoluteError = Math.abs(impactError);
    const isHit = outcome.type === "collision" || absoluteError <= 2;

    const freeResult: "hit" | "near" | "miss" = isHit
      ? "hit"
      : absoluteError <= 8
        ? "near"
        : "miss";
    const config = this.flightSystem.projectilePhysics.getConfig();
    const targetDistance = Math.abs(this.getTargetCenterX() - config.x0);

    // Effects
    const effectX = isHit
      ? this.enemyShip.x
      : Phaser.Math.Clamp(this.toScreenX(this.currentState.x), 300, 1010);
    if (isHit) {
      this.effects.impact(effectX, ENEMY_SHIP_Y - 12);
      this.commonEffects.flash(VisualColors.orange, 0.08, 170);
      this.commonEffects.softShake();
      SoundSystem.shared.play("impact");
    } else {
      this.effects.splash(effectX, SEA_LEVEL_Y, freeResult === "near");
      this.commonEffects.targetPulse(effectX, SEA_LEVEL_Y, VisualColors.cyan, 14);
      SoundSystem.shared.play("splash");
    }

    const feedbackDelay = isHit ? 1100 : 1400;
    this.cameraSystem.finish(isHit);
    this.awaitingReset = true;
    this.updateHud(this.currentState);
    this.time.delayedCall(120, () => this.projectile.deactivate());

    // Level-mode shot registration
    if (this.gameMode === "level") {
      const missionResult = this.missionSystem.registerShot(
        absoluteError,
        isHit,
        targetDistance,
      );
      this.updateLevelHUD();

      this.time.delayedCall(feedbackDelay, () => {
        SoundSystem.shared.play(isHit ? "success" : "failure");
        this.scoreSystem.registerResult(impactError, targetDistance, freeResult);
        const score = this.scoreSystem.snapshot;
        this.showFeedback(isHit, freeResult, impactError, absoluteError, score.precision);
        this.controls.setResultReady();
        this.hud.updateScore(score);

        if (missionResult.outcome !== "ongoing") {
          // Save progress
          const snap = this.missionSystem.snapshot;
          this.progressSystem.saveLevelResult(
            this.levelManager.difficulty!.id,
            this.levelManager.level!.id,
            snap.stars,
            snap.bestError ?? absoluteError,
            snap.bestPrecision,
          );

          // Show summary after a short extra delay
          this.time.delayedCall(1600, () => {
            const hasNext = this.levelManager.getNextLevel() !== null;
            this.controls.setDomVisible(false);
            this.levelSummaryPanel.show(snap, this.levelManager.level!, hasNext);
          });
        }
      });
    } else {
      // Free mode: existing behavior
      this.time.delayedCall(feedbackDelay, () => {
        SoundSystem.shared.play(isHit ? "success" : "failure");
        this.scoreSystem.registerResult(impactError, targetDistance, freeResult);
        const score = this.scoreSystem.snapshot;
        this.showFeedback(isHit, freeResult, impactError, absoluteError, score.precision);
        this.controls.setResultReady();
        this.hud.updateScore(score);
      });
    }
  }

  private showFeedback(
    isHit: boolean,
    result: "hit" | "near" | "miss",
    impactError: number,
    absoluteError: number,
    precision: number,
  ): void {
    if (isHit) {
      this.feedbackPanel.show({
        success: true,
        title: "Impacto confirmado",
        detail: `Impactaste el barco · error ${absoluteError.toFixed(2)} m`,
        explanation:
          "El proyectil alcanzó la cubierta del barco enemigo. La velocidad "
          + "horizontal y la caída coincidieron con la posición del objetivo.",
        precision,
      });
    } else {
      const overshoot = impactError > 0;
      const where = overshoot
        ? `El proyectil pasó ${absoluteError.toFixed(1)} m después del objetivo.`
        : `El proyectil cayó ${absoluteError.toFixed(1)} m antes del objetivo.`;
      const advice = overshoot
        ? "Reduce la velocidad inicial o baja ligeramente el ángulo."
        : "Aumenta la velocidad inicial o prueba un ángulo mayor.";
      this.feedbackPanel.show({
        success: false,
        near: result === "near",
        title: result === "near" ? "Casi aciertas" : "Disparo fallido",
        detail: where,
        explanation: result === "near" ? `Estás muy cerca. ${advice}` : advice,
        precision,
      });
    }
  }

  private prepareNextShot(): void {
    if (this.flightSystem.isFlying) return;
    // In level mode, if mission is finished, don't allow another shot
    if (this.gameMode === "level" && this.missionSystem.isFinished) return;
    this.awaitingReset = false;
    this.cameraSystem.reset();
    this.scoreSystem.prepare();
    this.controls.setPrepared();
    this.trajectoryRenderer.setFlightEmphasis(false);
    this.refreshPrediction(this.controls.values);
    this.feedbackPanel.hide();
    this.hud.updateScore(this.scoreSystem.snapshot);
  }

  // ─────────────────────────────────────────────────────────────────────────
  // HUD / guidance text
  // ─────────────────────────────────────────────────────────────────────────

  private updateGuidance(values: ControlPanelValues): void {
    if (!this.guidanceText || !this.prediction) return;
    // In level mode, keep the objective text unless in challenge mode
    if (this.gameMode === "level" && values.mode === "challenge") {
      this.guidanceText
        .setText("Modo Reto: estima el punto de impacto usando la dirección inicial.")
        .setColor(VisualHex.orange);
      return;
    }
    if (this.gameMode === "level" && values.mode === "help") {
      const sign = this.prediction.targetError >= 0 ? "+" : "";
      this.guidanceText
        .setText(
          `Objetivo: ${this.levelManager.level?.objectiveText ?? ""} · `
          + `Impacto previsto: ${this.prediction.impactX.toFixed(1)} m · `
          + `error ${sign}${this.prediction.targetError.toFixed(1)} m`,
        )
        .setColor(VisualHex.deepBlue);
      return;
    }
    // Free mode
    if (values.mode === "challenge") {
      this.guidanceText
        .setText("Modo Reto: estima el punto de impacto usando la dirección inicial.")
        .setColor(VisualHex.orange);
      return;
    }
    const sign = this.prediction.targetError >= 0 ? "+" : "";
    this.guidanceText
      .setText(
        `Impacto previsto: ${this.prediction.impactX.toFixed(1)} m · `
        + `error ${sign}${this.prediction.targetError.toFixed(1)} m · `
        + this.predictionSystem.getSuggestion(this.prediction),
      )
      .setColor(VisualHex.deepBlue);
  }

  private updateHud(state: ProjectileState): void {
    if (!this.hud || !this.prediction) return;
    const config = this.flightSystem.projectilePhysics.getConfig();
    this.hud.update({
      velocity: config.v0,
      angle: config.thetaDeg,
      gravityName: this.controls?.values.gravityName ?? "Tierra",
      gravity: config.gravity,
      time: state.time,
      v0x: state.vx,
      v0y: state.vy,
      flightTime: this.prediction.flightTime,
      range: this.prediction.range,
      impactError: this.prediction.targetError,
      maximumHeight: this.prediction.maximumHeight,
      x: state.x,
      y: state.y,
      speed: state.speed,
    });
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Environment
  // ─────────────────────────────────────────────────────────────────────────

  private drawEnvironment(): void {
    this.sceneArea = this.add.graphics().setDepth(-30);
    this.waveLayer = this.add.graphics().setDepth(2);
    this.ruler = this.add.graphics().setDepth(3);

    this.originLabel = this.add.text(0, 0, "0 m", {
      color: VisualHex.muted,
      fontFamily: VisualFonts.data,
      fontSize: "9px",
      fontStyle: "bold",
    }).setOrigin(0.5, 0);

    this.worldRoot.add([this.sceneArea, this.waveLayer, this.ruler, this.originLabel]);
  }

  private drawWaves(): void {
    this.waveLayer.clear();
    for (let layer = 0; layer < 4; layer += 1) {
      const yBase = SEA_LEVEL_Y + 7 + layer * 20;
      this.waveLayer.lineStyle(
        1.5,
        layer === 0 ? VisualColors.white : VisualColors.seaLight,
        layer === 0 ? 0.8 : 0.65,
      );
      this.waveLayer.beginPath();
      for (let x = -1000; x <= 3000; x += 9) {
        const y =
          yBase + Math.sin(x * 0.028 + this.waveTime * (1.35 + layer * 0.18)) * 4;
        if (x === -1000) this.waveLayer.moveTo(x, y);
        else this.waveLayer.lineTo(x, y);
      }
      this.waveLayer.strokePath();
    }
  }

  private updateMovingTarget(deltaSeconds: number): void {
    if (!this.enemyShip || !this.controls) return;
    const baseX = this.toScreenX(this.baseTargetX);
    if (this.controls.values.targetMoving) {
      this.targetTime += deltaSeconds;
      const desiredX = baseX + Math.sin(this.targetTime * 0.72) * 18;
      this.enemyShip.x = Phaser.Math.Linear(this.enemyShip.x, desiredX, 0.08);
    } else {
      this.enemyShip.x = Phaser.Math.Linear(this.enemyShip.x, baseX, 0.12);
    }
    this.targetMarker?.setX(this.enemyShip.x);
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Header
  // ─────────────────────────────────────────────────────────────────────────

  private createHeader(): void {
    this.headerBg = this.add.rectangle(640, 47, 1280, 94, VisualColors.white, 1);
    this.headerLine = this.add.rectangle(640, 93, 1280, 1, VisualColors.panelLight, 1);

    const manager = new MissionManager(this);
    new TacticalButton(
      this,
      112,
      47,
      "← Simulaciones",
      () => manager.returnToSelection(),
      { width: 180, height: 42, accent: VisualColors.deepBlue, fontSize: 13, secondary: true },
    );

    this.titleText = this.add.text(280, 20, "Combate Naval", {
      color: VisualHex.white,
      fontFamily: VisualFonts.display,
      fontSize: "27px",
      fontStyle: "bold",
    });

    // Level / mode badge (updated dynamically)
    this.levelBadgeText = this.add
      .text(281, 61, "", {
        color: VisualHex.muted,
        fontFamily: VisualFonts.body,
        fontSize: "12px",
      })
      .setVisible(false)
      .setDepth(15);

    // Attempts counter
    this.attemptsText = this.add
      .text(640, 61, "", {
        color: VisualHex.deepBlue,
        fontFamily: VisualFonts.display,
        fontSize: "12px",
        fontStyle: "bold",
      })
      .setOrigin(0.5, 0)
      .setVisible(false)
      .setDepth(15);

    this.trailToggleBtn = new TacticalButton(
      this,
      1000, // Will be repos in resize
      47,
      "Rastro: OFF",
      () => {
        const enabled = !this.trajectoryRenderer.isTrailEnabled;
        this.trajectoryRenderer.setTrailEnabled(enabled);
        this.trailToggleBtn.setLabel(`Rastro: ${enabled ? "ON" : "OFF"}`);
      },
      { width: 100, height: 28, accent: VisualColors.orange, secondary: true, fontSize: 11 },
    );

    // Help button
    this.helpBtn = new TacticalButton(
      this,
      1000,
      47,
      "?",
      () => {
        TutorialSystem.show(
          this,
          "Tiro parabólico relativo",
          "Ajusta velocidad, ángulo y gravedad. El proyectil sale de la boca del cañón y la velocidad relativa se suma a la componente horizontal. Modo Ayuda muestra la trayectoria completa; Modo Reto solo la dirección inicial.",
        );
      },
      { width: 46, height: 42, accent: VisualColors.deepBlue, fontSize: 17, secondary: true },
    );
    this.soundBtn = new SoundToggleButton(this, 1160, 47);
    this.fullscreenBtn = new FullscreenButton(this, 1020, 47);
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Target marker
  // ─────────────────────────────────────────────────────────────────────────

  private createTargetMarker(): void {
    const marker = this.add.graphics();
    // y is relative to the container origin (ENEMY_SHIP_Y).
    // At -10 the crosshair sits exactly on the new ship's hull.
    const y = -10;
    marker.fillStyle(VisualColors.white, 0.92);
    marker.fillCircle(0, y, 17);
    marker.lineStyle(2, VisualColors.danger, 0.9);
    marker.strokeCircle(0, y, 12);
    marker.lineBetween(-21, y, -14, y);
    marker.lineBetween(14, y, 21, y);
    marker.lineBetween(0, y - 21, 0, y - 14);
    marker.lineBetween(0, y + 14, 0, y + 21);
    // Thin tolerance-zone ring at physics target height (≈4.6 m above sea level)
    marker.lineStyle(1, VisualColors.danger, 0.28);
    marker.strokeCircle(0, -14, TARGET_RADIUS * WORLD_SCALE);
    const label = this.add
      .text(0, y - 28, "Objetivo", {
        color: VisualHex.danger,
        fontFamily: VisualFonts.body,
        fontSize: "9px",
        fontStyle: "bold",
      })
      .setOrigin(0.5);
    this.targetMarker = this.add
      .container(this.enemyShip.x, ENEMY_SHIP_Y, [marker, label])
      .setDepth(10);
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Coordinate transforms
  // ─────────────────────────────────────────────────────────────────────────

  private get worldOriginX(): number {
    return this.playerShip ? this.playerShip.getCannonMuzzlePosition().x : WORLD_ORIGIN_X;
  }

  private get worldOriginY(): number {
    return this.playerShip ? this.playerShip.getCannonMuzzlePosition().y : SEA_LEVEL_Y;
  }

  private getTargetCenterX(): number {
    return this.toWorldX(this.enemyShip?.x ?? this.toScreenX(this.baseTargetX));
  }

  private getTargetZone(): NavalTargetZone {
    const centerX = this.getTargetCenterX();
    return {
      centerX,
      centerY: this.toWorldY(ENEMY_SHIP_Y) + 4.6,
      radius: TARGET_RADIUS,
      minX: centerX - 2.5,
      maxX: centerX + 2.5,
      deckHeight: 6,
    };
  }

  private toScreenX(worldX: number): number {
    return this.worldOriginX + worldX * WORLD_SCALE;
  }

  private toScreenY(worldY: number): number {
    return this.worldOriginY - worldY * WORLD_SCALE;
  }

  private toWorldX(screenX: number): number {
    return (screenX - this.worldOriginX) / WORLD_SCALE;
  }

  private toWorldY(screenY: number): number {
    return (this.worldOriginY - screenY) / WORLD_SCALE;
  }
}
