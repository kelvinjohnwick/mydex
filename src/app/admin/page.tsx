"use client";

import React, { useEffect, useState } from "react";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount } from "wagmi";
import { ComprehensiveDashboard, ModuleHealthPanel } from "@/features/analytics";

const LOGO_CANDIDATES = ['/logo.png', '/logo.webp', '/logo.jpg', '/logo.jpeg', '/logo.svg'];

export default function AdminPage() {
  const { address, isConnected } = useAccount();
  const deployer = (process.env.NEXT_PUBLIC_DEPLOYER_ADDRESS || "").toLowerCase();
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadMessage, setUploadMessage] = useState<string>('');
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    let active = true;

    async function detectLogo() {
      for (const candidate of LOGO_CANDIDATES) {
        try {
          const response = await fetch(candidate, { method: 'HEAD' });
          if (response.ok && active) {
            setLogoUrl(candidate);
            return;
          }
        } catch {
          // ignore missing asset
        }
      }

      if (active) {
        setLogoUrl(null);
      }
    }

    detectLogo();
    return () => {
      active = false;
    };
  }, []);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    if (!file.type.startsWith('image/')) {
      setUploadMessage('Please upload a valid image file.');
      return;
    }

    setIsUploading(true);
    setUploadMessage('');

    try {
      const formData = new FormData();
      formData.append('logo', file);

      const response = await fetch('/api/upload-logo', {
        method: 'POST',
        body: formData,
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Upload failed.');
      }

      const uploadedUrl = `${data.url}?t=${Date.now()}`;
      setPreviewUrl(uploadedUrl);
      setLogoUrl(uploadedUrl);
      setUploadMessage('Logo uploaded successfully.');
    } catch (error) {
      setUploadMessage(error instanceof Error ? error.message : 'Upload failed.');
    } finally {
      setIsUploading(false);
      event.target.value = '';
    }
  }

  if (!isConnected) {
    return (
      <div className="min-h-screen bg-[#050816] text-white flex items-center justify-center">
        <div className="max-w-xl w-full p-8">
          <h2 className="text-2xl font-semibold mb-4">Admin Access Required</h2>
          <p className="mb-4 text-sm text-slate-300">Please connect the deployer wallet to access admin controls.</p>
          <ConnectButton />
        </div>
      </div>
    );
  }

  if (!address || address.toLowerCase() !== deployer) {
    return (
      <div className="min-h-screen bg-[#050816] text-white flex items-center justify-center">
        <div className="max-w-xl w-full p-8 text-center">
          <h2 className="text-2xl font-semibold mb-4">Access Denied</h2>
          <p className="text-sm text-slate-300">Your connected wallet does not match the configured deployer address.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050816] text-white p-8">
      <header className="mb-6">
        <h1 className="text-3xl font-bold">AstroDEX — Admin</h1>
        <p className="text-sm text-slate-400 mt-1">Deployer: {address}</p>
      </header>

      <section className="grid gap-6 lg:grid-cols-[1.6fr_1fr] mb-8">
        <div className="rounded-[2rem] border border-slate-800 bg-slate-900/90 p-6">
          <h2 className="text-xl font-semibold text-white">Logo Upload</h2>
          <p className="mt-2 text-sm text-slate-400">Upload a custom deployment logo for the homepage header.</p>

          <div className="mt-6 flex flex-col gap-4">
            {logoUrl ? (
              <img src={logoUrl} alt="Current logo" className="max-h-40 w-full rounded-3xl object-contain border border-slate-800 bg-slate-950 p-4" />
            ) : (
              <div className="flex h-40 items-center justify-center rounded-3xl border border-dashed border-slate-700 bg-slate-950/80 text-slate-500">
                No logo uploaded yet.
              </div>
            )}

            <label className="block rounded-3xl border border-slate-700 bg-slate-950/90 p-4 text-sm text-slate-200">
              <span className="font-semibold">Choose logo file</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/svg+xml"
                className="mt-3 w-full text-sm text-slate-100 file:mr-4 file:rounded-full file:border-0 file:bg-slate-700 file:px-4 file:py-2 file:text-sm file:text-white"
                onChange={handleFileChange}
                disabled={isUploading}
              />
            </label>

            <div className="space-y-2 text-sm text-slate-300">
              <p>{uploadMessage || 'Choose an image and upload to replace the header logo.'}</p>
              {isUploading && <p>Uploading logo…</p>}
            </div>
          </div>
        </div>

        <aside className="rounded-[2rem] border border-slate-800 bg-slate-900/90 p-6">
          <h3 className="text-lg font-semibold text-white">Deployment tools</h3>
          <p className="mt-3 text-sm text-slate-400">This admin page is reserved for the configured deployer address. Uploaded logos are persisted to the public assets directory.</p>
          <p className="mt-4 text-sm text-slate-400">After uploading a new logo, refresh the homepage to see it in the app header.</p>
        </aside>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ComprehensiveDashboard />
        </div>
        <div className="space-y-6">
          <ModuleHealthPanel />
          <div className="rounded-lg bg-slate-900 p-4 border border-slate-800">
            <h4 className="font-semibold mb-2">Governance Controls</h4>
            <p className="text-sm text-slate-400">Governance UI and proposal management tools go here.</p>
          </div>
          <div className="rounded-lg bg-slate-900 p-4 border border-slate-800">
            <h4 className="font-semibold mb-2">Risk Scores</h4>
            <p className="text-sm text-slate-400">Risk scoring and mitigation controls live here.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
