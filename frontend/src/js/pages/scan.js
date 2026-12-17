// Scan Waste page: upload / camera / paste → FastAPI /predict → result page.
import Alpine from "alpinejs";
import { api, getApiBase, setApiBase, isDemoMode, setDemoMode } from "../api.js";
import { ALLOWED_TYPES, MAX_UPLOAD_MB } from "../config.js";
import { saveScan, awardPoints, setLastScan, imageToDataUrl, newId } from "../lib/scans.js";

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export function scanPage() {
  return {
    file: null,
    previewUrl: "",
    dims: "",
    dragging: false,
    error: "",

    analyzing: false,
    step: 0,
    steps: [
      { label: "Checking image quality", icon: "focus" },
      { label: "MobileNetV2 is analysing", icon: "cpu" },
      { label: "ResNet50V2 is analysing", icon: "layers" },
      { label: "Vision Agent compares both answers", icon: "shield-check" },
    ],

    // AI service settings
    apiInput: getApiBase(),
    demo: isDemoMode(),
    status: "checking", // checking | online | offline | not_set | demo
    models: [],
    settingsOpen: false,

    // Camera
    camera: { open: false, error: "", facing: "environment", stream: null },

    init() {
      this.checkService();
      window.addEventListener("paste", (e) => {
        const item = [...(e.clipboardData?.items || [])].find((i) => i.type.startsWith("image/"));
        if (item && !this.analyzing) {
          this.setFile(item.getAsFile());
          Alpine.store("toasts").push("Image pasted from clipboard", "info");
        }
      });
      if (!getApiBase() && !this.demo) this.settingsOpen = true;
    },

    get statusText() {
      return {
        checking: "Checking AI service…",
        online: "AI service online",
        offline: "AI service offline",
        not_set: "AI service link not set",
        demo: "Demo mode (sample answers)",
      }[this.status];
    },
    get sizeText() {
      if (!this.file) return "";
      const kb = this.file.size / 1024;
      return kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${Math.round(kb)} KB`;
    },

    async checkService() {
      if (this.demo) return (this.status = "demo");
      if (!getApiBase()) return (this.status = "not_set");
      this.status = "checking";
      try {
        const h = await api.health();
        this.models = h.models || [];
        this.status = h.status === "ok" ? "online" : "offline";
      } catch {
        this.status = "offline";
      }
    },

    saveSettings() {
      setApiBase(this.apiInput);
      this.apiInput = getApiBase();
      setDemoMode(this.demo);
      this.checkService().then(() => {
        const t = Alpine.store("toasts");
        if (this.status === "online") t.push("Connected to the AI service");
        else if (this.status === "demo") t.push("Demo mode is on — answers are samples", "info");
        else t.push("Could not reach the AI service. Check the link and that Colab is running.", "error");
      });
    },

    /* ---------- choosing an image ---------- */
    pick() {
      this.$refs.fileInput.click();
    },
    onFileInput(e) {
      const f = e.target.files?.[0];
      if (f) this.setFile(f);
      e.target.value = "";
    },
    onDrop(e) {
      this.dragging = false;
      const f = e.dataTransfer?.files?.[0];
      if (f) this.setFile(f);
    },
    setFile(f) {
      this.error = "";
      if (!ALLOWED_TYPES.includes(f.type)) {
        this.error = "Please choose a JPG, PNG or WEBP image. (iPhone HEIC photos are not supported.)";
        return;
      }
      if (f.size > MAX_UPLOAD_MB * 1024 * 1024) {
        this.error = `This image is larger than ${MAX_UPLOAD_MB} MB. Please choose a smaller one.`;
        return;
      }
      if (this.previewUrl) URL.revokeObjectURL(this.previewUrl);
      this.file = f;
      this.previewUrl = URL.createObjectURL(f);
      const img = new Image();
      img.onload = () => {
        this.dims = `${img.naturalWidth} × ${img.naturalHeight}`;
        if (Math.min(img.naturalWidth, img.naturalHeight) < 64) {
          this.error = "This image is too small. Please use a photo at least 64 × 64 pixels.";
          this.file = null;
        }
      };
      img.src = this.previewUrl;
    },
    clear() {
      if (this.previewUrl) URL.revokeObjectURL(this.previewUrl);
      this.file = null;
      this.previewUrl = "";
      this.dims = "";
      this.error = "";
    },

    /* ---------- camera ---------- */
    async openCamera() {
      if (!navigator.mediaDevices?.getUserMedia) {
        this.$refs.captureInput.click(); // phones: opens the camera app
        return;
      }
      this.camera.open = true;
      this.camera.error = "";
      await this.startStream();
    },
    async startStream() {
      this.stopStream();
      try {
        this.camera.stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: this.camera.facing, width: { ideal: 1280 }, height: { ideal: 960 } },
          audio: false,
        });
        this.$refs.video.srcObject = this.camera.stream;
      } catch {
        this.camera.error = "Camera not available. Allow camera access in the browser, or upload a photo instead.";
      }
    },
    switchCamera() {
      this.camera.facing = this.camera.facing === "environment" ? "user" : "environment";
      this.startStream();
    },
    capture() {
      const video = this.$refs.video;
      if (!video?.videoWidth) return;
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      canvas.getContext("2d").drawImage(video, 0, 0);
      canvas.toBlob(
        (blob) => {
          this.setFile(new File([blob], `camera-${Date.now()}.jpg`, { type: "image/jpeg" }));
          this.closeCamera();
        },
        "image/jpeg",
        0.92
      );
    },
    stopStream() {
      this.camera.stream?.getTracks().forEach((t) => t.stop());
      this.camera.stream = null;
    },
    closeCamera() {
      this.stopStream();
      this.camera.open = false;
    },

    /* ---------- analysis ---------- */
    async analyze() {
      if (!this.file || this.analyzing) return;
      this.error = "";
      this.analyzing = true;
      this.step = 0;
      const ticker = setInterval(() => {
        if (this.step < this.steps.length - 1) this.step++;
      }, 700);
      try {
        const [result] = await Promise.all([api.predict(this.file), wait(2600)]);
        clearInterval(ticker);
        this.step = this.steps.length;

        const id = newId();
        const [image, thumb] = await Promise.all([imageToDataUrl(this.file, 900), imageToDataUrl(this.file, 160, 0.75)]);
        const at = new Date().toISOString();
        const points = result.decision === "accepted" ? awardPoints(id, `Scan accepted (${result.category})`) : 0;

        saveScan({
          id, at, thumb, fileName: this.file.name,
          decision: result.decision, reason: result.reason, category: result.category,
          confidence: result.confidence, hazardous: !!result.hazardous, points, demo: !!result.demo,
        });
        setLastScan({ id, at, image, fileName: this.file.name, points, result });
        await wait(450);
        window.location.href = "/app/result.html";
      } catch (err) {
        clearInterval(ticker);
        this.analyzing = false;
        this.error = err.message || "Something went wrong. Please try again.";
        Alpine.store("toasts").push(this.error, "error", 6000);
        if (err.code === "network" || err.code === "no_base") this.status = err.code === "no_base" ? "not_set" : "offline";
      }
    },
  };
}
