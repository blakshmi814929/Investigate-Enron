
import networkx as nx
import pandas as pd
import re
import os
import json
import gzip
from functools import lru_cache
from utils.data_loader import get_dataset

SNAPSHOT_PATH = os.path.join(
    os.path.dirname(os.path.dirname(__file__)),
    "data",
    "network_snapshot.json.gz"
)


def extract_emails(value):
    if pd.isna(value):
        return []

    return list(set(
        re.findall(
            r'[\w.+-]+@[\w.-]+\.\w+',
            str(value).lower()
        )
    ))


@lru_cache(maxsize=1)
def analyze_network():

    # Load precomputed network snapshot when available
    if os.path.exists(SNAPSHOT_PATH):
        with gzip.open(
            SNAPSHOT_PATH, "rt", encoding="utf-8"
        ) as file:
            return json.load(file)

    # Otherwise generate network from the local dataset
    emails = get_dataset()

    if emails is None or emails.empty:
        return {"nodes": [], "edges": [], "metrics": {}}

    graph = nx.DiGraph()

    for _, email in emails.iterrows():
        senders = extract_emails(email.get("sender"))
        recipients = extract_emails(email.get("recipient"))

        for sender in senders:
            for recipient in recipients:
                if sender != recipient:
                    graph.add_edge(
                        sender,
                        recipient,
                        weight=graph.get_edge_data(
                            sender, recipient, {}
                        ).get("weight", 0) + 1
                    )

    degree = nx.degree_centrality(graph)

    if graph.number_of_nodes() > 100:
        betweenness = nx.betweenness_centrality(
            graph,
            k=min(10, graph.number_of_nodes()),
            normalized=True,
            seed=42
        )
    else:
        betweenness = nx.betweenness_centrality(graph)

    top_degree = dict(
        sorted(degree.items(), key=lambda x: x[1], reverse=True)[:20]
    )

    top_betweenness = dict(
        sorted(betweenness.items(), key=lambda x: x[1], reverse=True)[:20]
    )

    return {
        "nodes": list(graph.nodes()),
        "edges": [
            {
                "source": source,
                "target": target,
                "weight": data["weight"]
            }
            for source, target, data in graph.edges(data=True)
        ],
        "metrics": {
            "degree_centrality": top_degree,
            "betweenness_centrality": top_betweenness,
            "total_email_addresses": graph.number_of_nodes(),
            "total_connections": graph.number_of_edges()
        }
    }
