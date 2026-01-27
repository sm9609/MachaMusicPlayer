/**
 * uhhh this is literally just a singular button so if u wanna make it pretty or smth idk pls do
 * @returns Login button
 */

function Login() {
    return (
        <div className="App">
            <header className="App-header">
                <a className="btn-spotify" href="/auth/login" >
                    Login with Spotify 
                </a>
            </header>
        </div>
    );
}

export default Login;
