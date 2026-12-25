import { useEffect, useState } from "react";
import { ArrowDownToLine, Check, Smartphone } from "lucide-react";

interface InstallPrompt extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{outcome:"accepted"|"dismissed"}>;
}
function standalone() {
  return typeof window.matchMedia==="function"&&window.matchMedia("(display-mode: standalone)").matches
    || (navigator as Navigator&{standalone?:boolean}).standalone===true;
}

export default function PwaStatus() {
  const [prompt,setPrompt]=useState<InstallPrompt|null>(null);
  const [installed,setInstalled]=useState(standalone);
  const [offlineReady,setOfflineReady]=useState(false);
  const [updateReady,setUpdateReady]=useState(false);
  const [instructions,setInstructions]=useState(false);

  useEffect(()=>{
    const onPrompt=(event:Event)=>{event.preventDefault();setPrompt(event as InstallPrompt);};
    const onInstalled=()=>{setInstalled(true);setPrompt(null);setInstructions(false);};
    window.addEventListener("beforeinstallprompt",onPrompt);
    window.addEventListener("appinstalled",onInstalled);
    let active=true;
    let registration:ServiceWorkerRegistration|undefined;
    let updateWorker:ServiceWorker|null=null;
    const observe=()=>{if(active&&registration?.waiting&&navigator.serviceWorker.controller)setUpdateReady(true);};
    const onUpdate=()=>{
      if(updateWorker)updateWorker.removeEventListener("statechange",observe);
      updateWorker=registration?.installing??null;
      updateWorker?.addEventListener("statechange",observe);
      observe();
    };
    const onController=()=>{if(active)setOfflineReady(!!navigator.serviceWorker.controller);};
    if("serviceWorker" in navigator&&import.meta.env.PROD){
      navigator.serviceWorker.addEventListener("controllerchange",onController);
      navigator.serviceWorker.register("/sw.js",{scope:"/",updateViaCache:"none"}).then(reg=>{
        if(!active)return;
        registration=reg;
        reg.addEventListener("updatefound",onUpdate);
        onUpdate();
        if(reg.active)onController();
        navigator.serviceWorker.ready.then(()=>onController()).catch(()=>{});
      }).catch(()=>{if(active)setOfflineReady(false);});
    }
    return()=>{
      active=false;
      window.removeEventListener("beforeinstallprompt",onPrompt);
      window.removeEventListener("appinstalled",onInstalled);
      if("serviceWorker" in navigator)navigator.serviceWorker.removeEventListener("controllerchange",onController);
      registration?.removeEventListener("updatefound",onUpdate);
      updateWorker?.removeEventListener("statechange",observe);
    };
  },[]);

  const install=async()=>{
    if(!prompt){setInstructions(v=>!v);return;}
    try{
      await prompt.prompt();
      const choice=await prompt.userChoice;
      if(choice.outcome==="accepted"){setInstalled(true);setInstructions(false);}
    }catch{setInstructions(true);}
    finally{setPrompt(null);}
  };
  return <section className="pwa-card" aria-label="Install PixelTools">
    <div className="pwa-card-icon" aria-hidden="true"><Smartphone size={22}/></div>
    <div className="pwa-card-copy">
      <strong>{installed?"PixelTools is installed":"Install the free PixelTools app"}</strong>
      <p aria-live="polite">{offlineReady?<><Check size={14}/> Available offline on this device.</>:"Open once online to prepare the tools for offline use. Browser support and storage availability vary."}</p>
      {updateReady&&<p className="pwa-update" aria-live="polite">An update is ready. Finish any current work, then close all PixelTools tabs and reopen to use it.</p>}
      {instructions&&<p className="pwa-instructions">In Chrome or Edge, use the browser’s Install app menu if available. On iPhone/iPad Safari, tap Share, then Add to Home Screen. If the browser does not support installation, keep using the website.</p>}
    </div>
    {!installed&&<button type="button" className="secondary-btn pwa-install" onClick={install}><ArrowDownToLine size={16}/>{prompt?"Install app":"How to install"}</button>}
  </section>;
}
