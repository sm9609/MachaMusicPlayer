import { useState } from "react";
import Login from './components/Login';
import WebPlayback from './components/WebPlayback';
import { useEffect } from 'react';
import './App.css';

function App() {

  const [token, setToken] = useState('');

  useEffect(() => {

    async function getToken() {
      const response = await fetch('/auth/token');
      const json = await response.json();
      setToken(json.access_token);
    }

    getToken();

  }, []);

  // right now no individual pages, just swaps out single page content for login vs player
  // we can change this later to have like actual pages using react-router
  return (
    <>
        { (token === '') ? <Login/> : <WebPlayback token={token} /> }
    </>
  );
}


export default App;
