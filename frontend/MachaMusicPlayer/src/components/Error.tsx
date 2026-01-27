/**
 * 
 * @returns A simple error message component for when the Spotify Web Playback instance is not active.
 */

function Error () {

    return (            
    <>
                <div className="container">
                    <div className="main-wrapper">
                        <b> Instance not active. Transfer your playback using your Spotify app </b>
                    </div>
                </div>
            </>)
}

export default Error;
