import Phaser from "phaser";
import { DeliveryZone } from "../entities/DeliveryZone";
import { Drone } from "../entities/Drone";
import { PackageDrop } from "../entities/PackageDrop";
import { AIRDROP_LEVELS } from "../game/data/airdropLevels";
import { AirdropEffectSystem } from "../game/systems/AirdropEffectSystem";
import { CommonEffectSystem } from "../game/systems/CommonEffectSystem";
import {
  AirdropPhysicsSystem,
  type AirdropPackageState,
  type AirdropPrediction,
} from "../game/systems/AirdropPhysicsSystem";
import {
  AirdropMissionSystem,
  type AirdropResult,
  type AirdropState,
} from "../game/systems/AirdropMissionSystem";
import { AirdropProgressSystem } from "../game/systems/AirdropProgressSystem";
import { SoundSystem } from "../game/systems/SoundSystem";
import { PackageTrailSystem } from "../game/systems/PackageTrailSystem";
import { VisualColors, VisualFonts, VisualHex } from "../game/theme/VisualTheme";
import type { AirdropLevel } from "../game/types/AirdropLevel";
import {
  DIFFICULTY_CONFIGS,
  type DifficultyConfig,
} from "../game/types/Difficulty";
import {
  AirdropControlPanel,
  type AirdropControlValues,
} from "../game/ui/AirdropControlPanel";
import { AirdropSetupPanel } from "../game/ui/AirdropSetupPanel";
import { AirdropSummaryPanel } from "../game/ui/AirdropSummaryPanel";
import { AirdropTelemetryPanel } from "../game/ui/AirdropTelemetryPanel";
import { FeedbackPanel } from "../game/ui/FeedbackPanel";
import { TacticalButton } from "../game/ui/TacticalButton";
import { SoundToggleButton } from "../game/ui/SoundToggleButton";
import { FullscreenButton } from "../game/ui/FullscreenButton";
import { MissionManager } from "../systems/MissionManager";
import { ChallengeGenerator } from "../game/systems/ChallengeGenerator";

// Layout variables, formerly constants
let SIM_X = 286;
let SIM_Y = 112;
let SIM_WIDTH = 724;
let SIM_HEIGHT = 548;
let GROUND_Y = 615;
const WORLD_SCALE = 3.68;
let WORLD_END_X = 194;

type PlayMode = "selecting" | "level" | "free";

export class AirdropScene extends Phaser.Scene {
  private readonly dropPhysics = new AirdropPhysicsSystem();
  private readonly mission = new AirdropMissionSystem();
  private readonly progress = new AirdropProgressSystem();

  private worldRoot!: Phaser.GameObjects.Container;
  private drone!: Drone;
  private packageDrop!: PackageDrop;
  private deliveryZone!: DeliveryZone;
  private packageShadow!: Phaser.GameObjects.Ellipse;
  private packageFocus!: Phaser.GameObjects.Arc;
  private trails!: PackageTrailSystem;
  private effects!: AirdropEffectSystem;
  private commonEffects!: CommonEffectSystem;
  private controls!: AirdropControlPanel;
  private telemetry!: AirdropTelemetryPanel;
  private feedback!: FeedbackPanel;
  private setup!: AirdropSetupPanel;
  private summary!: AirdropSummaryPanel;
  private guidance!: Phaser.GameObjects.Text;
  private levelBadge!: Phaser.GameObjects.Text;
  private windGraphics!: Phaser.GameObjects.Graphics;
  private headerBg!: Phaser.GameObjects.Rectangle;
  private headerLine!: Phaser.GameObjects.Rectangle;
  private fullscreenBtn!: FullscreenButton;
  private soundBtn!: SoundToggleButton;
  
  private simFrameBg!: Phaser.GameObjects.Graphics;
  private sceneryGraphics!: Phaser.GameObjects.Graphics;
  private maskShape!: Phaser.GameObjects.Graphics;

  private playMode: PlayMode = "selecting";
  private level: AirdropLevel | null = null;
  private difficulty: DifficultyConfig | null = null;
  private state: AirdropState = "idle";
  private droneX = 0;
  private droneFlightTime = 0;
  private packageState: AirdropPackageState | undefined;
  private packageHistory: AirdropPackageState[] = [];
  private prediction: AirdropPrediction | undefined;
  private lastResult: AirdropResult | null = null;
  private resolved = false;
  private predictionAccumulator = 0;
  private telemetryAccumulator = 0;

  public constructor() {
    super("AirdropScene");
  }

  public create(): void {
    this.scale.on(Phaser.Scale.Events.RESIZE, this.handleResize, this);
    
    this.cameras.main.setBackgroundColor(VisualColors.background);
    this.createHeader();
    this.createSimulation();
    this.createInterface();
    this.createOverlays();
    this.controls.setDomVisible(false);
    this.setup.showDifficulties();
    this.cameras.main.fadeIn(240, 247, 250, 252);
    
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off(Phaser.Scale.Events.RESIZE, this.handleResize, this);
      SoundSystem.shared.stopAll();
    });

    this.handleResize(this.scale.gameSize);
  }

  public update(_time: number, deltaMilliseconds: number): void {
    if (this.playMode === "selecting" || this.resolved || !this.level) return;
    const dt = Math.min(deltaMilliseconds / 1000, 0.033);
    const values = this.controls.values;
    const droneSpeed = this.currentDroneSpeed(values);
    this.droneFlightTime += dt;
    this.droneX += droneSpeed * dt;
    this.drone.setPosition(this.toX(this.droneX), this.toY(this.currentHeight(values)));

    if (this.state === "drone_flying") {
      this.predictionAccumulator += dt;
      if (this.predictionAccumulator >= 0.075) {
        this.predictionAccumulator = 0;
        this.refreshPrediction(values);
      }
      if (this.droneX > WORLD_END_X) this.resolveEscaped();
    } else if (this.state === "package_falling") {
      this.updatePackage(dt, values);
    }
    this.telemetryAccumulator += dt;
    if (this.telemetryAccumulator >= 0.05) {
      this.telemetryAccumulator = 0;
      this.updateTelemetry(values);
    }
  }

  private createHeader(): void {
    this.headerBg = this.add.rectangle(0, 47, 1280, 94, VisualColors.white, 1).setOrigin(0, 0.5);
    this.headerLine = this.add.rectangle(0, 93, 1280, 1, VisualColors.panelLight, 1).setOrigin(0, 0.5);
    new TacticalButton(
      this,
      108,
      47,
      "<- Simulaciones",
      () => new MissionManager(this).returnToSelection(),
      { width: 174, height: 42, accent: VisualColors.deepBlue, fontSize: 12, secondary: true },
    );
    this.add.text(286, 19, "Airdrop con Dron", {
      color: VisualHex.white,
      fontFamily: VisualFonts.display,
      fontSize: "27px",
      fontStyle: "bold",
    });
    this.add.text(287, 60, "Movimiento semiparabolico", {
      color: VisualHex.muted,
      fontFamily: VisualFonts.body,
      fontSize: "13px",
    });
    this.levelBadge = this.add.text(1075, 47, "Seleccion de mision", {
      color: VisualHex.cyan,
      fontFamily: VisualFonts.body,
      fontSize: "12px",
      fontStyle: "bold",
    }).setOrigin(1, 0.5);
    this.soundBtn = new SoundToggleButton(this, 1192, 47);
    this.fullscreenBtn = new FullscreenButton(this, 1052, 47);
  }

  private createSimulation(): void {
    this.simFrameBg = this.add.graphics();
    this.drawSimFrame();
    
    this.worldRoot = this.add.container(0, 0);

    this.sceneryGraphics = this.add.graphics();
    this.drawScenery();
    this.worldRoot.add(this.sceneryGraphics);

    this.windGraphics = this.add.graphics().setDepth(2);
    this.worldRoot.add(this.windGraphics);
    this.trails = new PackageTrailSystem(
      this,
      (x) => this.toX(x),
      (y) => this.toY(y),
      this.worldRoot,
    );
    this.deliveryZone = new DeliveryZone(this, this.toX(128), GROUND_Y - 6);
    this.drone = new Drone(this, this.toX(8), this.toY(62)).setScale(0.82).setDepth(10);
    this.packageDrop = new PackageDrop(this, 0, 0);
    this.packageShadow = this.add.ellipse(0, GROUND_Y - 3, 32, 9, VisualColors.shadow, 0.18)
      .setDepth(6)
      .setVisible(false);
    this.packageFocus = this.add.circle(0, 0, 20, VisualColors.cyan, 0.03)
      .setStrokeStyle(2, VisualColors.cyan, 0.52)
      .setDepth(9)
      .setVisible(false);
    this.worldRoot.add([
      this.deliveryZone,
      this.drone,
      this.packageDrop,
      this.packageShadow,
      this.packageFocus,
    ]);
    this.tweens.add({
      targets: this.packageFocus,
      scale: { from: 0.88, to: 1.12 },
      alpha: { from: 0.42, to: 0.72 },
      duration: 620,
      yoyo: true,
      repeat: -1,
      ease: "Sine.inOut",
    });
    this.effects = new AirdropEffectSystem(this, this.worldRoot);
    this.commonEffects = new CommonEffectSystem(this, this.worldRoot);

    this.maskShape = this.make.graphics({ x: 0, y: 0 });
    this.updateMask();
    this.worldRoot.setMask(this.maskShape.createGeometryMask());
    
    this.guidance = this.add.text(SIM_X + SIM_WIDTH / 2, 126, "Selecciona una mision para comenzar.", {
      color: VisualHex.deepBlue,
      fontFamily: VisualFonts.body,
      fontSize: "12px",
      fontStyle: "bold",
      align: "center",
      backgroundColor: "#FFFFFFD9",
      padding: { x: 12, y: 6 },
    }).setOrigin(0.5, 0).setDepth(30);
  }

  private drawSimFrame(): void {
    this.simFrameBg.clear();
    this.simFrameBg.fillStyle(VisualColors.shadow, 0.07);
    this.simFrameBg.fillRoundedRect(SIM_X, SIM_Y + 4, SIM_WIDTH, SIM_HEIGHT, 18);
    this.simFrameBg.fillStyle(VisualColors.sky, 1);
    this.simFrameBg.lineStyle(1, VisualColors.panelLight, 1);
    this.simFrameBg.fillRoundedRect(SIM_X, SIM_Y, SIM_WIDTH, SIM_HEIGHT, 18);
    this.simFrameBg.strokeRoundedRect(SIM_X, SIM_Y, SIM_WIDTH, SIM_HEIGHT, 18);
  }

  private drawScenery(): void {
    this.sceneryGraphics.clear();
    this.sceneryGraphics.fillStyle(0xdff4ff, 1);
    this.sceneryGraphics.fillRect(SIM_X + 1, SIM_Y + 1, SIM_WIDTH - 2, SIM_HEIGHT - 2);
    this.sceneryGraphics.fillStyle(0xffffff, 0.86);
    this.sceneryGraphics.fillEllipse(390, 185, 105, 34);
    this.sceneryGraphics.fillEllipse(455, 180, 130, 44);
    this.sceneryGraphics.fillEllipse(520, 190, 90, 30);
    this.sceneryGraphics.fillStyle(0xfef3c7, 0.95);
    this.sceneryGraphics.fillCircle(SIM_X + SIM_WIDTH - 80, 175, 38);
    this.sceneryGraphics.fillStyle(0xc7eadc, 1);
    this.sceneryGraphics.fillRect(SIM_X + 1, GROUND_Y - 75, SIM_WIDTH - 2, 114);
    
    // Draw repeating mountains across the width
    this.sceneryGraphics.fillStyle(0x8dd1bb, 1);
    let mx = SIM_X + 14;
    while (mx < SIM_X + SIM_WIDTH) {
      this.sceneryGraphics.fillTriangle(mx, GROUND_Y, mx + 110, 485, mx + 220, GROUND_Y);
      mx += 170;
      if (mx < SIM_X + SIM_WIDTH) {
        this.sceneryGraphics.fillTriangle(mx, GROUND_Y, mx + 155, 460, mx + 310, GROUND_Y);
      }
      mx += 230;
    }
    
    this.sceneryGraphics.fillStyle(0x7cc7a9, 1);
    this.sceneryGraphics.fillRect(SIM_X + 1, GROUND_Y, SIM_WIDTH - 2, 7);
  }

  private updateMask(): void {
    this.maskShape.clear();
    this.maskShape.fillStyle(0xffffff, 1);
    this.maskShape.fillRoundedRect(SIM_X, SIM_Y, SIM_WIDTH, SIM_HEIGHT, 18);
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    const w = gameSize.width;
    
    this.headerBg.setSize(w, 94);
    this.headerLine.setSize(w, 1);
    this.fullscreenBtn.setPosition(w - 195, 47);
    this.soundBtn.setPosition(w - 65, 47);
    this.levelBadge.setPosition(w - 290, 47);

    // Recalculate sim area width
    SIM_WIDTH = w - 556;
    WORLD_END_X = (SIM_WIDTH - 16) / WORLD_SCALE;

    this.telemetry.setPosition(w - 140, 392);
    
    // Feedback and Setup panels should be centered or dynamically sized
    this.feedback.setPosition(SIM_X + SIM_WIDTH / 2, 205);
    this.guidance.setPosition(SIM_X + SIM_WIDTH / 2, 126);

    this.drawSimFrame();
    this.drawScenery();
    this.updateMask();
    
    // Re-draw wind and delivery zone based on new dimensions
    if (this.level) {
      this.drawWind(this.level.windAcceleration);
    }
  }

  private createInterface(): void {
    this.controls = new AirdropControlPanel(this, 140, 407, {
      onChange: (values) => this.onControlsChanged(values),
      onDrop: () => this.dropPackage(),
      onReset: () => this.handleResultAction(),
    });
    this.telemetry = new AirdropTelemetryPanel(this, 1143, 392);
    this.feedback = new FeedbackPanel(this, 648, 205);
  }

  private createOverlays(): void {
    this.setup = new AirdropSetupPanel(this, this.progress, {
      onLevel: (level, difficulty) => this.startMission(level, difficulty, false),
      onFree: () => this.startMission(AIRDROP_LEVELS[0], DIFFICULTY_CONFIGS[0], true),
      onBack: () => new MissionManager(this).returnToSelection(),
    });
    this.summary = new AirdropSummaryPanel(this, {
      onNext: () => this.startNextLevel(),
      onRetry: () => {
        if (this.level && this.difficulty) this.startMission(this.level, this.difficulty, false);
      },
      onLevels: () => this.returnToLevels(),
    });
  }

  private startMission(
    level: AirdropLevel,
    difficulty: DifficultyConfig,
    free: boolean,
  ): void {
    this.playMode = free ? "free" : "level";
    
    const generator = new ChallengeGenerator();
    const modifiedLevel = {
      ...level,
      targetX: generator.randomizeValue(level.targetX, difficulty.id, 0.15),
      windAcceleration: generator.randomizeValue(level.windAcceleration, difficulty.id, 0.30)
    };

    this.level = modifiedLevel;
    this.difficulty = difficulty;
    this.mission.configure(modifiedLevel, difficulty, free);
    this.controls.setDomVisible(true);
    this.controls.applyLevel(modifiedLevel, this.mission.droneSpeed, this.mission.droneHeight);
    this.controls.setFreeMode(free);
    this.controls.applyDifficulty(difficulty.mode, !difficulty.allowModeChange && !free);
    this.levelBadge.setText(free ? "Practica libre" : `Nivel ${level.id} - ${difficulty.name}`);
    this.deliveryZone.setPosition(this.toX(modifiedLevel.targetX), GROUND_Y - 6);
    this.deliveryZone.setRadiusPixels(this.mission.targetRadius * WORLD_SCALE);
    this.drawWind(level.windAcceleration);
    this.prepareAttempt();
  }

  private prepareAttempt(): void {
    if (!this.level) return;
    const values = this.controls.values;
    this.resolved = false;
    this.lastResult = null;
    this.state = "drone_flying";
    this.droneX = this.level.droneStartX;
    this.droneFlightTime = 0;
    this.predictionAccumulator = 0;
    this.telemetryAccumulator = 0;
    this.packageState = undefined;
    this.packageHistory = [];
    this.drone.setPosition(this.toX(this.droneX), this.toY(this.currentHeight(values))).setVisible(true);
    this.packageDrop.setVisible(false);
    this.packageShadow.setVisible(false);
    this.packageFocus.setVisible(false);
    this.trails.clearAll();
    this.feedback.hide();
    this.controls.setDroneFlying();
    this.guidance.setText(this.level.objectiveText);
    this.refreshPrediction(values);
    this.updateTelemetry(values);
    SoundSystem.shared.startDrone();
  }

  private dropPackage(): void {
    if (this.state !== "drone_flying" || !this.level) return;
    const values = this.controls.values;
    this.mission.registerAttempt();
    SoundSystem.shared.play("launch");
    this.state = "package_falling";
    this.packageState = this.dropPhysics.configure({
      x0: this.droneX,
      y0: this.currentHeight(values),
      horizontalVelocity: this.currentDroneSpeed(values),
      gravity: values.gravity,
      windAcceleration: this.level.windAcceleration,
    });
    this.prediction = this.dropPhysics.predict(this.currentTargetX(values));
    this.packageHistory = [this.packageState];
    this.trails.drawPrediction([], 0, 0, false);
    this.packageDrop.release(this.toX(this.packageState.x), this.toY(this.packageState.y));
    this.packageShadow.setPosition(this.toX(this.packageState.x), GROUND_Y - 3).setVisible(true);
    this.packageFocus
      .setPosition(this.toX(this.packageState.x), this.toY(this.packageState.y))
      .setVisible(true);
    this.controls.setPackageFalling();
    this.guidance.setText("Paquete liberado: observa su movimiento semiparabolico.");
  }

  private updatePackage(deltaSeconds: number, values: AirdropControlValues): void {
    if (!this.packageState || !this.level) return;
    this.packageState = this.dropPhysics.step(deltaSeconds);
    this.packageHistory.push(this.packageState);
    this.packageDrop
      .setPosition(this.toX(this.packageState.x), this.toY(Math.max(0, this.packageState.y)));
    this.packageFocus.setPosition(
      this.toX(this.packageState.x),
      this.toY(Math.max(0, this.packageState.y)),
    );
    this.packageDrop.updateFlight(this.packageState.vx, this.packageState.vy, this.packageState.time);
    this.packageShadow
      .setX(this.toX(this.packageState.x))
      .setScale(Math.max(0.35, 1 - this.packageState.y / 180))
      .setAlpha(Math.max(0.08, 0.3 - this.packageState.y / 600));
    this.trails.drawActual(this.packageHistory, values.trailEnabled);
    if (this.packageState.y <= 0) {
      if (this.prediction) {
        this.packageState = this.dropPhysics.getStateAt(this.prediction.fallTime);
        this.packageHistory[this.packageHistory.length - 1] = this.packageState;
        this.packageDrop.setPosition(this.toX(this.packageState.x), this.toY(0));
      }
      this.resolveImpact();
    }
  }

  private resolveImpact(): void {
    if (!this.packageState || !this.level || this.resolved) return;
    this.packageState = { ...this.packageState, y: 0 };
    this.packageDrop.setPosition(this.toX(this.packageState.x), this.toY(0)).land();
    this.packageShadow.setVisible(false);
    this.packageFocus.setVisible(false);
    const targetX = this.currentTargetX(this.controls.values);
    const result = this.mission.evaluate(this.packageState.x, targetX);
    this.resolveResult(result);
    const effectX = this.toX(this.packageState.x);
    if (result.success) {
      this.deliveryZone.celebrate();
      this.effects.success(effectX, GROUND_Y - 8);
      this.commonEffects.successBurst(effectX, GROUND_Y - 8);
      this.commonEffects.flash(VisualColors.green, 0.07, 180);
      SoundSystem.shared.play("impact");
    } else {
      this.effects.dust(effectX, GROUND_Y - 7, result.near);
      this.commonEffects.failureBurst(effectX, GROUND_Y - 7);
      SoundSystem.shared.play("impact");
    }
  }

  private resolveEscaped(): void {
    if (this.resolved) return;
    this.mission.registerAttempt();
    this.commonEffects.flash(VisualColors.danger, 0.08, 180);
    SoundSystem.shared.play("failure");
    this.resolveResult(this.mission.escapedResult());
  }

  private resolveResult(result: AirdropResult): void {
    if (!this.level || !this.difficulty) return;
    this.resolved = true;
    this.lastResult = result;
    this.state = result.state;
    this.controls.setResultReady();
    this.guidance.setText(result.title);
    SoundSystem.shared.stopDrone();
    if (this.playMode === "level") {
      this.progress.saveResult(this.difficulty.id, this.level.id, {
        stars: result.stars,
        error: Number.isFinite(result.absoluteError) ? result.absoluteError : 999,
        precision: result.precision,
        releaseTime: this.droneFlightTime,
        attempts: 1,
        completed: result.success,
      });
    }
    this.time.delayedCall(430, () => {
      if (!this.scene.isActive()) return;
      SoundSystem.shared.play(result.success ? "success" : "failure");
      this.feedback.show({
        success: result.success,
        near: result.near,
        title: result.title,
        detail: result.detail,
        explanation: result.explanation,
        precision: result.precision,
      });
      this.updateTelemetry(this.controls.values, result.error);
    });
    if (this.playMode === "level" && !result.success && !this.mission.hasAttemptsLeft) {
      this.time.delayedCall(1500, () => this.showSummary());
    }
  }

  private handleResultAction(): void {
    if (!this.lastResult) return;
    if (this.playMode === "free") {
      this.prepareAttempt();
    } else if (this.lastResult.success || !this.mission.hasAttemptsLeft) {
      this.showSummary();
    } else {
      this.prepareAttempt();
    }
  }

  private showSummary(): void {
    if (!this.lastResult || !this.level || !this.difficulty) return;
    this.controls.setDomVisible(false);
    this.summary.show(
      this.lastResult,
      this.level,
      this.difficulty,
      this.mission.attempts,
      this.level.id < AIRDROP_LEVELS.length,
    );
  }

  private startNextLevel(): void {
    if (!this.level || !this.difficulty) return;
    const next = AIRDROP_LEVELS.find((level) => level.id === this.level!.id + 1);
    if (next) this.startMission(next, this.difficulty, false);
    else this.returnToLevels();
  }

  private returnToLevels(): void {
    if (!this.difficulty) return;
    this.playMode = "selecting";
    this.controls.setDomVisible(false);
    this.drone.setVisible(false);
    this.packageDrop.setVisible(false);
    this.packageShadow.setVisible(false);
    this.packageFocus.setVisible(false);
    this.trails.clearAll();
    this.feedback.hide();
    SoundSystem.shared.stopAll();
    this.setup.showLevels(this.difficulty);
  }

  private onControlsChanged(values: AirdropControlValues): void {
    if (this.playMode === "selecting" || this.state !== "drone_flying") return;
    if (this.playMode === "free") {
      this.deliveryZone.setX(this.toX(values.targetX));
    }
    this.drone.setY(this.toY(this.currentHeight(values)));
    this.refreshPrediction(values);
    this.updateTelemetry(values);
  }

  private refreshPrediction(values: AirdropControlValues): void {
    if (!this.level || this.state !== "drone_flying") return;
    this.dropPhysics.configure({
      x0: this.droneX,
      y0: this.currentHeight(values),
      horizontalVelocity: this.currentDroneSpeed(values),
      gravity: values.gravity,
      windAcceleration: this.level.windAcceleration,
    });
    this.prediction = this.dropPhysics.predict(this.currentTargetX(values));
    const points: { x: number; y: number }[] = [];
    for (let i = 0; i <= 45; i += 1) {
      const state = this.dropPhysics.getStateAt(this.prediction.fallTime * i / 45);
      points.push({ x: state.x, y: Math.max(0, state.y) });
    }
    if (values.mode === "challenge" || this.difficulty?.id === "expert") {
      this.trails.drawPrediction([], 0, 0, false);
    } else if (this.difficulty?.id === "normal") {
      this.trails.drawPartial(points);
    } else {
      this.trails.drawPrediction(
        points,
        this.prediction.impactX,
        this.prediction.idealReleaseX,
        true,
      );
    }
  }

  private updateTelemetry(values: AirdropControlValues, error?: number): void {
    if (!this.level) return;
    this.telemetry.updateData({
      droneX: this.droneX,
      droneSpeed: this.currentDroneSpeed(values),
      height: this.currentHeight(values),
      gravity: values.gravity,
      wind: this.level.windAcceleration,
      attempts: this.mission.attempts,
      maxAttempts: this.mission.attemptsLimit,
      status: this.statusText(),
      packageState: this.packageState,
      prediction: this.prediction,
      currentError: error,
    });
  }

  private drawWind(wind: number): void {
    this.windGraphics.clear();
    if (Math.abs(wind) < 0.01) return;
    this.windGraphics.lineStyle(2, VisualColors.cyan, 0.35);
    for (let y = 245; y <= 430; y += 70) {
      for (let x = SIM_X + 70; x <= SIM_X + SIM_WIDTH - 70; x += 150) {
        const direction = Math.sign(wind);
        this.windGraphics.lineBetween(x, y, x + direction * 32, y);
        this.windGraphics.lineBetween(x + direction * 32, y, x + direction * 23, y - 6);
        this.windGraphics.lineBetween(x + direction * 32, y, x + direction * 23, y + 6);
      }
    }
  }

  private currentDroneSpeed(values: AirdropControlValues): number {
    return this.playMode === "free" ? values.droneSpeed : this.mission.droneSpeed;
  }

  private currentHeight(values: AirdropControlValues): number {
    return this.playMode === "free" ? values.height : this.mission.droneHeight;
  }

  private currentTargetX(values: AirdropControlValues): number {
    return this.playMode === "free" ? values.targetX : this.level!.targetX;
  }

  private statusText(): string {
    if (this.state === "drone_flying") return "Dron en vuelo - listo para soltar";
    if (this.state === "package_falling") return "Paquete en caida";
    if (this.state === "success") return "Entrega exitosa";
    if (this.state === "near") return "Casi entrega";
    if (this.state === "drone_escaped") return "Dron fuera del area";
    if (this.state === "miss") return "Entrega fallida";
    return "Preparado";
  }

  private toX(worldX: number): number {
    return SIM_X + 8 + worldX * WORLD_SCALE;
  }

  private toY(worldY: number): number {
    return GROUND_Y - worldY * WORLD_SCALE;
  }
}
