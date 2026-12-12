"use client";
import { useEffect, useState } from "react";
import { getRenders } from "./GarmentBackground";

export function GarmentCardImage({ kind }: { kind: string }) {
  const [url,setUrl]=useState("");
  useEffect(()=>{
    let active=true;
    getRenders().then(items=>{
      if(active)setUrl(items.find(item=>item.kind===kind && item.variant===3)?.url || "");
    }).catch(()=>{});
    return ()=>{active=false;};
  },[kind]);
  return <div className="garment-card-image" aria-hidden="true">
    {url ? <img src={url} alt="" draggable={false}/> : <div className="garment-card-placeholder"/>}
  </div>;
}
