const Loading = ({ isLoading }) => {
    return (
        <div className="main">
            <div className="container">
                <div className="city"></div>
                <div className="highway"></div>

                <div className={`car-container ${isLoading ? 'drive-in' : 'drive-out'}`}>
                    <div className="car">
                        <img src="https://i.imgur.com/n947rWL.png" alt="" />
                    </div>
                    <div className="wheel">
                        <img src="https://i.imgur.com/uZh01my.png" alt="" />
                        <img src="https://i.imgur.com/uZh01my.png" alt="" />
                    </div>
                </div>

                <div className={`loading-text ${!isLoading ? 'hidden' : ''}`}>
                    LOADING...
                </div>
            </div>
        </div>
    )
}

export default Loading