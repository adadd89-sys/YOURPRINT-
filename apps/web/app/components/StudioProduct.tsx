"use client";
import {useEffect,useState} from "react";
import {getRenders} from "./GarmentBackground";
export function StudioProduct({kind,variant=3,className=""}:{kind:string;variant?:number;className?:string}){
 const [url,setUrl]=useState("");
 useEffect(()=>{let active=true;setUrl("");getRenders().then(items=>{if(active)setUrl(items.find(i=>i.kind===kind&&i.variant===variant)?.url||"");}).catch(()=>{});return()=>{active=false;};},[kind,variant]);
 return <div className={"studio-product "+className} aria-hidden="true">{url?<img src={url} alt="" draggable={false}/>:<span className="studio-product-empty"/>}</div>;
}