import {useState,useEffect} from 'react'
export const useLS=(k,d)=>{
  const [v,s]=useState(()=>{try{const r=localStorage.getItem(k);return r==null?d:JSON.parse(r)}catch{return d}})
  useEffect(()=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}},[k,v])
  return [v,s]
}
