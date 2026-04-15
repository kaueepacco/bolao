const axios = require('axios');

exports.buscarPartidas = async () => {
  const response = await axios.get(
    'https://api.football-data.org/v4/competitions/WC/matches',
    {
      headers: {
        'X-Auth-Token': process.env.FOOTBALL_API_KEY
      }
    }
  );

  return response.data;
};