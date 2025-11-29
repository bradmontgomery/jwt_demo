# Demo React + FastAPI and JWT

This is a demo application that show's a very simple example of a front-end REACT application using JWT to pass claims to an API.

## Directory Structure

- `frontend/` contains the front-end react application
- `backend/app.py` is the source code for the FastAPI-based backend code.

## Goals: React app

The front-end app consists of the following:

- A single page react app that simply "pretends" to log a user in (via Oauth)
- A button that simulates an additional API call that contains a JWT token

## Goals: Fast API

The _backend_ application, writtin in Python using FastAPI consists of the following:

- a single '/users' endpoint that expects to be called with a valid JWT token
- the `/users` endpoint validates the user is "authenticated"
- the `/users` endpoint returns a JSON payload with fabricated user data.


## Goals: Architecture diagram

Produce a mermaid diagram in this readme that illustrates the flow of data for OAuth and JWT api access