/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-unused-vars */


import Image from 'next/image';
import './style/Card.css';
import { useEffect, useState } from 'react';
import Link from 'next/link';





const removeVietnameseTones = (str: string): string => {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');
};

// Props type
interface HighlightTextProps {
  name: string;
  name_unsigned: string;
  userInput: string;
  highlightClassName?: string;
  normalClassName?: string;
}

// Component
const HighlightText: React.FC<HighlightTextProps> = ({
  name,
  name_unsigned,
  userInput,
  highlightClassName = 'text-blue-600 font-semibold',
  normalClassName = 'text-black',
}) => {
    const rawWords = userInput.trim().toLowerCase().split(/\s+/);
    const keywords = rawWords.map(removeVietnameseTones);
    
    const unsigned = name_unsigned;
    const original = name;
    
    const result: { text: string; highlight: boolean }[] = [];
    let lastIndex = 0;
    
    for (const keyword of keywords) {
        const matchIndex = unsigned.indexOf(keyword, lastIndex);
        if (matchIndex === -1) continue;
        
        console.log(name_unsigned);
        
        const pre = unsigned.slice(lastIndex, matchIndex);
        const preLen = pre.length;
        const matchLen = keyword.length;
        
        console.log(name.slice(matchIndex,matchIndex+matchLen));

        const origStart = lastIndex + (original.slice(lastIndex).indexOf(pre) || 0) + preLen;
        const origEnd = origStart + matchLen;

        if (origStart > lastIndex) {
            result.push({
                text: original.slice(lastIndex, origStart),
                highlight: false,
            });
        }

        result.push({
            text: original.slice(origStart, origEnd),
            highlight: true,
        });

        lastIndex = origEnd;
    }

    if (lastIndex < original.length) {
        result.push({
        text: original.slice(lastIndex),
        highlight: false,
        });
    }

    return (
        <span>
        {result.map((part, index) => (
            <span
            key={index}
            className={(part.highlight) ? highlightClassName : normalClassName}
            >
            {part.text}
            </span>
        ))}
        </span>
    );
};




interface Prop{ 
    item: M_chiendich
    searchkey:string;
}
export default function CardForSearch( {item,searchkey} : Prop) {
    const current = item.current.toLocaleString('vi', {style : 'currency', currency : 'VND'});
    const target = item.target.toLocaleString('vi', {style : 'currency', currency : 'VND'});
    const bar = Math.round((item.current / item.target)*100);
    

    return (
        // card cho gridsystem 12cols trong global.css
        <Link href={`/chiendich/${item._id}`}  className="flex gap-1">
            <img className='rounded-lg w-[20%]  aspect-square object-cover' src={item.thumbnail} alt="thumnailcard" />
            <HighlightText name={item.name} name_unsigned={item.name_unsigned} userInput={searchkey}   />
        </Link>
    );
}