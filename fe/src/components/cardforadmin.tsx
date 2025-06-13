
/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-unused-vars */
import React from 'react';

interface CardPJAdminProps extends React.HTMLAttributes<HTMLDivElement> {
    chiendich?: M_chiendich;
}

export default function CardPJAdmin({ chiendich, ...restProps }: CardPJAdminProps) {
    if(!chiendich) return ;

    return (
        <div {...restProps} >
            <img className='aspect-square w-full object-cover rounded' src={chiendich.thumbnail} alt="thumnail"/>
            <h5 className='mx-1'>{chiendich.name}</h5>
        </div>
    );
}
