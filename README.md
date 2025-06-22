# illumineers-arena-client

Web client to use with the illumineers-arena engine.

### Contributing
For details on how to get started adding cards, see the [wiki](https://github.com/SWU-Karabast/forceteki/wiki).

## Development Quickstart
Follow these instructions to get to the point of being able to run client and connect to a default game. These instruction assume you have a [server](https://github.com/VforV93/illumineers-arena) running locally.

### Install Dependencies
The following demonstrates how to install dependencies and run the client server.

```bash
# install node dependencies
npm install
npm run dev
```

Once this is running you can go to http://localhost:3000 to get to the home page. 

To start a game with 2 players open one tab to http://localhost:3000, click login and choose one user.
Open another tab in a different browser(or InPrivate/Anonymous) and login as the second user.

Create a game with one of the two player, access with the other player and start a game.

The state updater is currently set to log game state updates to the console as they are received.
