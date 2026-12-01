import React, { useState, useRef, useEffect } from 'react';
import { Upload, Image as ImageIcon, Camera, Sparkles, GitCommitHorizontal, RefreshCw } from 'lucide-react';

function getEmbeddedDeployInfo() {
  try {
    const raw = import.meta.env.VITE_DEPLOY_INFO;
    if (raw) {
      return typeof raw === 'string' ? JSON.parse(raw) : raw;
    }
  } catch {
    // ignore malformed metadata
  }
  return null;
}

function formatDeployDate(isoString) {
  if (!isoString) return '';
  try {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(date);
  } catch {
    return '';
  }
}

export default function EmptyState({ onFileSelect }) {
  const [isDragging, setIsDragging] = useState(false);
  const [deployInfo] = useState(() => getEmbeddedDeployInfo());
  const [latestServerDeploy, setLatestServerDeploy] = useState(null);
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  // Automatically check live deployed version.json on mount to detect newer server deploys
  useEffect(() => {
    let active = true;
    const checkLiveDeploy = async () => {
      try {
        const res = await fetch(`./version.json?t=${Date.now()}`, { cache: 'no-store' });
        if (!res.ok) return;
        const remote = await res.json();
        if (!active || !remote?.deployId) return;
        if (
          deployInfo &&
          (remote.deployId !== deployInfo.deployId || remote.deployedAt !== deployInfo.deployedAt)
        ) {
          setLatestServerDeploy(remote);
        }
      } catch {
        // Ignore offline / unreachable check; embedded deployInfo still renders accurately
      }
    };
    checkLiveDeploy();
    return () => {
      active = false;
    };
  }, [deployInfo]);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.type.startsWith('image/')) {
        onFileSelect(file);
      }
    }
  };

  const handleInputChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
    }
  };

  const formattedDate = formatDeployDate(deployInfo?.deployedAt);
  const deployUrl = deployInfo?.runId
    ? `https://github.com/Steklish/Insta_crop/actions/runs/${deployInfo.runId}`
    : deployInfo?.shortSha && deployInfo.shortSha !== 'local'
      ? `https://github.com/Steklish/Insta_crop/commit/${deployInfo.shortSha}`
      : null;

  return (
    <div className="flex-1 w-full max-w-4xl mx-auto px-2 sm:px-4 pt-4 sm:pt-8 md:pt-12 pb-1 flex flex-col items-center justify-between gap-6">
      {/* Main Upload Content */}
      <div className="w-full flex flex-col items-center">
        {/* Hero Header */}
        <div className="text-center max-w-xl mb-4 sm:mb-8">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#a9967f]/15 border border-[#a9967f]/30 text-[#a9967f] text-[11px] sm:text-xs font-semibold mb-2 sm:mb-3">
            <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            <span>No More Cropping Out Photo Edges</span>
          </div>
          <h2 className="text-xl xs:text-2xl sm:text-4xl font-extrabold tracking-tight text-[#e1e1e0]">
            Fit Any Photo onto <span className="bg-gradient-to-r from-[#a9967f] via-[#e1e1e0] to-[#7b7061] bg-clip-text text-transparent">Any Canvas</span>
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-[#a0a0a0]">
            Transform pictures into aesthetic Instagram 4:5 portraits, 1:1 squares, or 9:16 reels with matching blurred backgrounds in seconds.
          </p>
        </div>

        {/* Main Upload Drag & Drop Zone */}
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`w-full max-w-2xl relative rounded-2xl sm:rounded-3xl border-2 border-dashed p-5 sm:p-8 md:p-12 text-center transition-all cursor-pointer ${
            isDragging
              ? 'border-[#a9967f] bg-[#a9967f]/10 scale-[1.01]'
              : 'border-[#3a3a3c] bg-[#252526] hover:border-[#a9967f]/60 hover:bg-[#2a2a2c]'
          }`}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleInputChange}
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleInputChange}
          />

          <div className="flex flex-col items-center justify-center gap-3 sm:gap-4">
            <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-xl sm:rounded-2xl bg-[#2a2a2c] border border-[#a9967f]/30 flex items-center justify-center text-[#a9967f] shadow-xl shadow-black/40">
              <Upload className="w-6 h-6 sm:w-8 sm:h-8 animate-bounce" />
            </div>

            <div>
              <h3 className="text-base sm:text-lg font-bold text-[#e1e1e0]">
                {isDragging ? 'Drop photo here to format' : 'Select or drop an image here'}
              </h3>
              <p className="text-[11px] sm:text-xs text-[#a0a0a0] mt-1">
                Supports JPEG, PNG, WebP, HEIC/AVIF up to high-resolution camera files
              </p>
            </div>

            <div className="flex flex-col xs:flex-row items-center justify-center gap-2.5 sm:gap-3 mt-1 sm:mt-2 w-full xs:w-auto" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full xs:w-auto flex items-center justify-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl bg-[#a9967f] hover:bg-[#7b7061] text-[#1c1c1e] text-xs sm:text-sm font-bold shadow-lg shadow-[#a9967f]/20 transition-all hover:scale-105 active:scale-95"
              >
                <ImageIcon className="w-4 h-4" />
                <span>Browse Photos</span>
              </button>

              <button
                type="button"
                onClick={() => cameraInputRef.current?.click()}
                className="w-full xs:w-auto flex items-center justify-center gap-2 px-4 py-2 sm:py-2.5 rounded-xl bg-[#3a3a3c] hover:bg-[#4a4a4c] text-[#e1e1e0] text-xs sm:text-sm font-medium border border-[#3a3a3c] transition-all"
              >
                <Camera className="w-4 h-4 text-[#a9967f]" />
                <span>Take Photo</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Deploy Version Tracking Badge (Only on Image Selection Page) */}
      {deployInfo && (
        <div className="w-full flex flex-wrap items-center justify-center gap-2 mt-auto pt-2">
          {deployUrl ? (
            <a
              href={deployUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#252526]/90 hover:bg-[#2a2a2c] border border-[#3a3a3c]/90 hover:border-[#a9967f]/50 text-[10px] font-mono text-[#e1e1e0]/60 hover:text-[#e1e1e0]/90 transition-colors shadow-sm"
              title={`Deploy ${deployInfo.deployId}${deployInfo.runId ? ` (Run ${deployInfo.runId})` : ''} • ${deployInfo.deployedAt}`}
            >
              <GitCommitHorizontal className="w-3 h-3 text-[#a9967f] flex-shrink-0" />
              <span className="text-[#a9967f] font-semibold">Deploy {deployInfo.deployId}</span>
              {formattedDate && (
                <>
                  <span className="text-[#e1e1e0]/30">•</span>
                  <span>{formattedDate}</span>
                </>
              )}
            </a>
          ) : (
            <div
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#252526]/90 border border-[#3a3a3c]/90 text-[10px] font-mono text-[#e1e1e0]/60 shadow-sm"
              title={`Deploy ${deployInfo.deployId} • ${deployInfo.deployedAt}`}
            >
              <GitCommitHorizontal className="w-3 h-3 text-[#a9967f] flex-shrink-0" />
              <span className="text-[#a9967f] font-semibold">Deploy {deployInfo.deployId}</span>
              {formattedDate && (
                <>
                  <span className="text-[#e1e1e0]/30">•</span>
                  <span>{formattedDate}</span>
                </>
              )}
            </div>
          )}

          {latestServerDeploy && (
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#a9967f]/15 hover:bg-[#a9967f]/25 border border-[#a9967f]/40 text-[10px] font-mono text-[#a9967f] font-semibold transition-colors active:scale-95"
              title={`Newer deploy available: ${latestServerDeploy.deployId} (${formatDeployDate(latestServerDeploy.deployedAt)})`}
            >
              <RefreshCw className="w-2.5 h-2.5" />
              <span>Update {latestServerDeploy.deployId}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
