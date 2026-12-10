import type { ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'secondary' | 'ghost';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	variant?: Variant;
}

const VARIANT_CLASSES: Record<Variant, string> = {
	primary: 'bg-rosa text-painel',
	secondary: 'bg-white text-painel',
	ghost: 'bg-transparent text-texto-apagado underline',
}

export function Button({ variant = 'primary', className = '', ...rest}: ButtonProps) {
	return (
		<button className={`font-titulo px-3 py-1 text-sm font-bold uppercase ${VARIANT_CLASSES[variant]} ${className}`} {...rest} />
	);
}