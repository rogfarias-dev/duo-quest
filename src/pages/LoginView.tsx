const LoginView = () => {
	return (
		<main className="relative min-h-screen bg-[url('/login-bg.png')] bg-cover bg-center bg-no-repeat">
			<div className="absolute inset-0 bg-linear-to-t from-[#0c0c23] to-[#0c0cf2]/20" aria-hidden="true"></div>
			<img src="/duo-quest.png" alt="logo" className="relative w-full px-14 py-8 z-10" />
			<img src="/avatars.png" alt="avatars" className="relative px-4 z-10" />
			<div>
				<button className="relative z-10 w-full px-8 py-4 bg-rosa text-white">Entrar</button>
			</div>
		</main>
	)
}

export default LoginView