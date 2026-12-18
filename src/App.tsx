import { Navigate, Route, Routes } from 'react-router'
import { MobileFrame } from './components/MobileFrame'
import { LoginView } from './pages/LoginView'
import { PairingView } from './pages/PairingView'

const App = () => {
	return (
		<MobileFrame>
			<Routes>
				<Route path='/' element={<LoginView />} />
				<Route path='/comecar' element={<PairingView />} />
			</Routes>
		</MobileFrame>
	)
}

export default App