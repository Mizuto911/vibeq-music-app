export type SongURL = {
  url: string;
  method: "POST" | "PUT";
  songID: string;
};

export type CoverURL = {
  url: string;
  method: "POST" | "PUT";
  coverID: string;
};

export type ProfileURL = {
  url: string;
  method: "POST" | "PUT";
  profileID: string;
};
