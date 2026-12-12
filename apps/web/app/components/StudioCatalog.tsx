"use client";
import Link from "next/link";
import {useState} from "react";
import {StudioProduct} from "./StudioProduct";
const products=[{kind:"tee",name:"Футболка",filter:"Футболки"},{kind:"hoodie",name:"Худи",filter:"Худи"},{kind:"sweatshirt",name:"Свитшот",filter:"Свитшоты"}];
export function StudioCatalog({compact=false}:{compact?:boolean}){
 const [filter,setFilter]=useState("Все");
 return <>{!compact&&<nav className="studio-filters" aria-label="Категории">{["Все","Футболки","Худи","Свитшоты"].map(f=><button type="button" key={f} aria-pressed={filter===f} onClick={()=>setFilter(f)}>{f}</button>)}</nav>}
 <div className={compact?"studio-grid compact":"studio-grid"}>{products.filter(p=>filter==="Все"||p.filter===filter).map(p=><Link className="studio-card" key={p.kind} href={"/designer?garment="+p.kind}><StudioProduct kind={p.kind}/><div className="studio-card-label"><div><strong>{p.name}</strong><small>Цена по макету</small></div><b aria-hidden="true">→</b></div></Link>)}</div></>;
}