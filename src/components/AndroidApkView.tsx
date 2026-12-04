import { useMemo, useState } from 'react';
import JSZip from 'jszip';
import { Download, Terminal, CheckCircle2, FileCode } from 'lucide-react';
import { generateAndroidProjectFiles, ApkExportConfig } from '../engine/androidProjectExport';

export function AndroidApkView() {
  const [config, setConfig] = useState<ApkExportConfig>({
    appName: 'NEXUS RETROID X ULTRA',
    packageId: 'com.nexus.retroid',
    versionName: '2026.1.0-ULTRA',
    versionCode: 202601,
    minSdk: 24,
    targetSdk: 34,
    defaultQuality: 'EQUILIBRADO',
    enableWallpaperService: true,
  });

  const projectFiles = useMemo(() => generateAndroidProjectFiles(config), [config]);
  const [selectedPath, setSelectedPath] = useState(projectFiles[0].path);
  const [downloading, setDownloading] = useState(false);

  const activeFile = projectFiles.find((f) => f.path === selectedPath) ?? projectFiles[0];

  const handleDownloadZip = async () => {
    setDownloading(true);
    try {
      const zip = new JSZip();
      for (const file of projectFiles) {
        zip.file(file.path, file.content);
      }
      zip.file(
        'README_INSTALACAO.md',
        `# ${config.appName} — Projeto Android Multi-Módulo Pronto para GitHub Actions\n\n` +
          `1. Este repositório já possui os módulos Gradle \`:app\`, \`:core:model\`, \`:core:preferences\` e o workflow \`.github/workflows/android-build.yml\`.\n` +
          `2. O workflow compila o frontend web automaticamente para \`app/src/main/assets/\`, aceita as licenças do Android SDK 34 sem SIGPIPE e gera \`app/build/outputs/apk/debug/app-debug.apk\`.\n` +
          `3. Após o workflow concluir no GitHub, baixe o artefato \`NEXUS-RETROID-X-ULTRA-debug-apk\` na aba Actions.\n`
      );
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'NEXUS-RETROID-X-ULTRA-Android-Project.zip';
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">NEXUS RETROID X ULTRA · Android APK & GitHub CI</h1>
          <p className="text-xs text-slate-400 mt-1">
            Arquitetura multi-módulo real no repositório (<code className="text-cyan-300">:app</code>, <code className="text-cyan-300">:core:model</code>, <code className="text-cyan-300">:core:preferences</code>) com correção de <code className="text-cyan-300">sdkmanager --licenses</code>
          </p>
        </div>

        <button
          type="button"
          onClick={handleDownloadZip}
          disabled={downloading}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-lime-400 hover:bg-lime-300 text-slate-950 text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          {downloading ? 'Empacotando ZIP...' : 'Baixar Blueprint APK (ZIP)'}
        </button>
      </div>

      {/* CI Fix Explanation Callout */}
      <div className="rounded-2xl border border-lime-400/30 bg-[#0c203f] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm font-bold text-lime-300">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            Correção Definitiva de sdkmanager --licenses em .github/workflows/android-build.yml
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            O erro com <code className="text-cyan-200">cmdline-tools/16.0/bin/sdkmanager --licenses</code> ocorre por SIGPIPE (141) sob <code className="text-cyan-200">pipefail</code> ou caminho divergente de cmdline-tools. O workflow do repositório usa <code className="text-lime-300">android-actions/setup-android@v3</code>, localiza dinamicamente o <code className="text-lime-300">sdkmanager</code>, executa <code className="text-lime-300">set +o pipefail</code>, compila os assets web e roda <code className="text-lime-300">gradle clean testDebugUnitTest assembleDebug</code>.
          </p>
        </div>
      </div>

      {/* Configurator */}
      <div className="rounded-2xl border border-white/10 bg-[#0b1936] p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 text-xs">
        <label className="space-y-1">
          <span className="text-slate-300 font-semibold">Nome do App</span>
          <input
            type="text"
            value={config.appName}
            onChange={(e) => setConfig({ ...config, appName: e.target.value })}
            className="w-full rounded-lg bg-[#071124] border border-white/15 px-3 py-2 text-white"
          />
        </label>
        <label className="space-y-1">
          <span className="text-slate-300 font-semibold">Package ID</span>
          <input
            type="text"
            value={config.packageId}
            onChange={(e) => setConfig({ ...config, packageId: e.target.value })}
            className="w-full rounded-lg bg-[#071124] border border-white/15 px-3 py-2 font-mono text-cyan-200"
          />
        </label>
        <label className="space-y-1">
          <span className="text-slate-300 font-semibold">Min SDK (Moto E40)</span>
          <input
            type="number"
            value={config.minSdk}
            onChange={(e) => setConfig({ ...config, minSdk: Number(e.target.value) || 24 })}
            className="w-full rounded-lg bg-[#071124] border border-white/15 px-3 py-2 font-mono tabular-nums text-white"
          />
        </label>
        <label className="space-y-1">
          <span className="text-slate-300 font-semibold">Target SDK</span>
          <input
            type="number"
            value={config.targetSdk}
            onChange={(e) => setConfig({ ...config, targetSdk: Number(e.target.value) || 34 })}
            className="w-full rounded-lg bg-[#071124] border border-white/15 px-3 py-2 font-mono tabular-nums text-white"
          />
        </label>
        <label className="space-y-1">
          <span className="text-slate-300 font-semibold">WallpaperService</span>
          <select
            value={config.enableWallpaperService ? 'yes' : 'no'}
            onChange={(e) => setConfig({ ...config, enableWallpaperService: e.target.value === 'yes' })}
            className="w-full rounded-lg bg-[#071124] border border-white/15 px-3 py-2 text-white"
          >
            <option value="yes">Ativado (Live Voxel)</option>
            <option value="no">Desativado</option>
          </select>
        </label>
      </div>

      {/* File Browser + Code Viewer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 rounded-2xl border border-white/10 bg-[#0b1936] p-4 space-y-2">
          <div className="flex items-center gap-2 px-2 pb-2 border-b border-white/10 text-xs font-bold text-white">
            <Terminal className="w-4 h-4 text-cyan-300" />
            Arquivos Gerados do Projeto
          </div>
          {projectFiles.map((file) => {
            const active = activeFile.path === file.path;
            return (
              <button
                key={file.path}
                type="button"
                onClick={() => setSelectedPath(file.path)}
                className={`w-full text-left p-2.5 rounded-xl border transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#122b5e] border-cyan-400/50 text-white'
                    : 'bg-[#081329] border-white/5 text-slate-300 hover:border-white/20'
                }`}
              >
                <div className="text-xs font-mono font-bold truncate">{file.path}</div>
                <div className="text-[11px] text-slate-400 truncate mt-0.5">{file.description}</div>
              </button>
            );
          })}
        </div>

        <div className="lg:col-span-8 rounded-2xl border border-white/10 bg-[#0b1936] p-5 space-y-3">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/10">
            <div className="flex items-center gap-2 min-w-0">
              <FileCode className="w-4 h-4 text-lime-400 shrink-0" />
              <span className="text-sm font-mono font-bold text-white truncate">{activeFile.path}</span>
            </div>
            <span className="text-xs font-mono text-cyan-300 shrink-0">{activeFile.language}</span>
          </div>
          <pre className="max-h-[430px] overflow-auto rounded-xl bg-[#071124] border border-white/10 p-4 text-xs font-mono text-cyan-100 leading-relaxed">
            {activeFile.content}
          </pre>
        </div>
      </div>
    </div>
  );
}
