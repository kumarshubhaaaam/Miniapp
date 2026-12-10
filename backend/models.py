from datetime import date
from typing import Annotated, Literal
from urllib.parse import urlsplit
import ipaddress
import re

from pydantic import (
    AfterValidator,
    BaseModel,
    ConfigDict,
    Field,
    StringConstraints,
    model_validator,
)

Name = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=300)
]
Label = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)
]
Labels = Annotated[list[Label], Field(max_length=64)]
Number = Annotated[int, Field(ge=1, le=2147483647)]


def https_url(value):
    if not value:
        return ""
    parts = urlsplit(value)
    host = parts.hostname or ""
    if (
        parts.scheme != "https"
        or "." not in host
        or parts.username is not None
        or parts.password is not None
        or parts.port not in (None, 443)
        or host.endswith((".local", ".localhost", ".internal"))
        or "\\" in value
        or any(ord(c) <= 32 for c in value)
    ):
        raise ValueError("Use a public HTTPS URL")
    try:
        address = ipaddress.ip_address(host)
    except ValueError:
        return value
    if not address.is_global:
        raise ValueError("Private address")
    return value


URL = Annotated[str, StringConstraints(max_length=2048), AfterValidator(https_url)]


def artwork_url(value):
    if re.fullmatch(r"/artwork/[0-9a-f]{64}/[1-9][0-9]{0,3}\.webp", value):
        return value
    return https_url(value)


Artwork = Annotated[
    str, StringConstraints(max_length=2048), AfterValidator(artwork_url)
]


class Model(BaseModel):
    model_config = ConfigDict(
        extra="forbid", str_strip_whitespace=True, allow_inf_nan=False
    )


class Credit(Model):
    name: Name
    character: str = Field(default="", max_length=500)
    job: str = Field(default="", max_length=150)
    profile_url: Artwork = ""


class SeasonMetadata(Model):
    description: str = Field(default="", max_length=12000)
    air_date: date | None = None
    image_url: Artwork = ""


class Episode(SeasonMetadata):
    number: Number
    title: Name
    playback_url: URL = ""

    runtime: int | None = Field(default=None, ge=1, le=100000)


class Season(SeasonMetadata):
    name: str = Field(default="", max_length=300)
    number: Annotated[int, Field(ge=0, le=10000)]
    episodes: list[Episode] = Field(max_length=1000)

    @model_validator(mode="after")
    def unique_episodes(self):
        if len({e.number for e in self.episodes}) != len(self.episodes):
            raise ValueError("Repeated episode number")
        return self


class Title(Model):
    media_type: Literal["movie", "series", "anime"] = "movie"
    title: Name
    tmdb_id: Number | None = None
    imdb_id: Annotated[str, Field(pattern=r"^tt[0-9]{7,12}$")] | None = None
    tagline: str = Field(default="", max_length=1000)
    india_release_date: date | None = None
    release_override: date | None = None
    release_status: str = Field(default="", max_length=80)
    vote_count: int | None = Field(default=None, ge=0)
    original_language: str = Field(default="", max_length=80)
    production_countries: Labels = []
    production_companies: Labels = []
    certification: str = Field(default="", max_length=80)
    credits: list[Credit] = Field(default_factory=list, max_length=500)
    crew: list[Credit] = Field(default_factory=list, max_length=500)
    creators: Labels = []
    manual_overrides: Labels = []
    original_title: Annotated[str, Field(max_length=300)] = ""
    description: Annotated[str, Field(max_length=12000)] = ""
    release_date: date | None = None
    year: Annotated[int, Field(ge=1870, le=2200)] | None = None
    runtime: Annotated[int, Field(gt=0, le=100000)] | None = None
    rating: Annotated[float, Field(ge=0, le=10)] | None = None
    genres: Labels = []
    languages: Labels = []
    country: Annotated[str, Field(max_length=150)] = ""
    logo_url: Artwork = ""
    cast: Labels = []
    poster_url: Artwork = ""
    backdrop_url: Artwork = ""
    trailer_url: URL = ""
    playback_url: URL = ""
    source_id: Number | None = None
    status: Literal["draft", "published"] = "draft"
    featured: bool = False
    collections: Labels = []
    categories: Labels = []
    display_order: Annotated[int, Field(ge=0, le=2147483647)] = 0
    seasons: list[Season] = Field(default_factory=list, max_length=200)

    @model_validator(mode="after")
    def structure(self):
        if self.seasons and self.media_type == "movie":
            raise ValueError("Seasons require a series or anime")
        if len({s.number for s in self.seasons}) != len(self.seasons):
            raise ValueError("Repeated season number")
        if self.release_date and not self.year:
            self.year = self.release_date.year
        return self


class Group(Model):
    name: Label
    kind: Literal["categories", "collections"]


class Source(Model):
    name: Label
    url: Annotated[URL, Field(min_length=1)]


class Section(Model):
    name: Label
    source: Literal[
        "hero",
        "featured",
        "trending",
        "movie",
        "series",
        "anime",
        "latest",
        "upcoming",
        "group",
        "india_hindi",
        "india_south",
        "india_series",
    ]
    group_id: Number | None = None
    position: Annotated[int, Field(ge=0, le=100000)]
    maximum: Annotated[int, Field(ge=1, le=40)]
    visible: bool = True

    @model_validator(mode="after")
    def check_group(self):
        if (self.source == "group") != bool(self.group_id):
            raise ValueError("Choose a group for a group section")
        return self
